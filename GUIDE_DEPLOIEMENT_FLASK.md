# Guide Complet — Déployer un Site avec Flask

## 1. Structure du projet Flask

```
affinite-alea/
│
├── app.py                  # Point d'entrée Flask
├── requirements.txt        # Dépendances Python
├── .gitignore
│
├── templates/              # HTML (Jinja2)
│   └── index.html
│
└── static/                 # CSS, JS, images
    ├── css/
    │   └── style.css
    └── js/
        ├── app.js
        ├── engine.js
        ├── parser.js
        ├── storage.js
        └── export.js
```

---

## 2. Adapter le projet existant

### 2.1 Déplacer les fichiers

```bash
# Créer les dossiers Flask
mkdir templates static/css static/js

# Déplacer les fichiers
mv index.html templates/
mv css/style.css static/css/
mv js/*.js static/js/
```

### 2.2 Modifier index.html (liens vers static)

Dans `templates/index.html`, remplacer tous les chemins relatifs :

```html
<!-- AVANT -->
<link rel="stylesheet" href="css/style.css">
<script src="js/app.js"></script>

<!-- APRÈS (Jinja2 url_for) -->
<link rel="stylesheet" href="{{ url_for('static', filename='css/style.css') }}">
<script src="{{ url_for('static', filename='js/app.js') }}"></script>
```

### 2.3 Créer `app.py`

```python
from flask import Flask, render_template

app = Flask(__name__)

@app.route('/')
def index():
    return render_template('index.html')

if __name__ == '__main__':
    app.run(debug=True)
```

### 2.4 Créer `requirements.txt`

```
flask==3.0.3
gunicorn==21.2.0
```

### 2.5 Créer `.gitignore`

```
__pycache__/
*.pyc
venv/
.env
*.sqlite3
```

---

## 3. Tester en local

```bash
# Créer un environnement virtuel
python -m venv venv

# Activer (Windows)
venv\Scripts\activate

# Installer les dépendances
pip install -r requirements.txt

# Lancer le serveur de développement
python app.py
# → http://127.0.0.1:5000
```

---

## 4. Options de déploiement

### Option A — PythonAnywhere (Gratuit, Recommandé pour débuter)

**Avantages :** gratuit, simple, pensé pour Flask.

1. Créer un compte sur [pythonanywhere.com](https://www.pythonanywhere.com)

2. Uploader les fichiers via l'onglet **Files** ou Git :
   ```bash
   # Dans la console PythonAnywhere
   git clone https://github.com/ton-compte/affinite-alea.git
   ```

3. Créer un virtualenv :
   ```bash
   mkvirtualenv --python=python3.11 affinite-venv
   pip install -r affinite-alea/requirements.txt
   ```

4. Configurer la **Web App** :
   - Onglet **Web** → *Add a new web app*
   - Choisir **Manual configuration** → Python 3.11
   - **Source code** : `/home/ton-user/affinite-alea`
   - **Virtualenv** : `/home/ton-user/.virtualenvs/affinite-venv`

5. Éditer le fichier WSGI (`/var/www/ton-user_pythonanywhere_com_wsgi.py`) :
   ```python
   import sys
   sys.path.insert(0, '/home/ton-user/affinite-alea')

   from app import app as application
   ```

6. Cliquer **Reload** → site disponible sur `ton-user.pythonanywhere.com`

---

### Option B — Render (Gratuit, Déploiement Git automatique)

1. Pousser le projet sur GitHub

2. Sur [render.com](https://render.com) → *New Web Service* → connecter le repo

3. Configuration :

   | Champ | Valeur |
   |-------|--------|
   | Environment | Python 3 |
   | Build Command | `pip install -r requirements.txt` |
   | Start Command | `gunicorn app:app` |

4. Render déploie automatiquement à chaque `git push`

---

### Option C — VPS (Ubuntu) avec Nginx + Gunicorn

Pour un serveur dédié (DigitalOcean, OVH, etc.) :

```bash
# 1. Installer les dépendances système
sudo apt update && sudo apt install python3-pip python3-venv nginx -y

# 2. Cloner et configurer le projet
git clone https://github.com/ton-compte/affinite-alea.git /var/www/affinite
cd /var/www/affinite
python3 -m venv venv && source venv/bin/activate
pip install -r requirements.txt

# 3. Tester Gunicorn
gunicorn --bind 0.0.0.0:8000 app:app
```

**Créer le service systemd** (`/etc/systemd/system/affinite.service`) :

```ini
[Unit]
Description=Gunicorn — Affinite Alea
After=network.target

[Service]
User=www-data
WorkingDirectory=/var/www/affinite
ExecStart=/var/www/affinite/venv/bin/gunicorn --workers 3 --bind unix:/run/affinite.sock app:app

[Install]
WantedBy=multi-user.target
```

**Configurer Nginx** (`/etc/nginx/sites-available/affinite`) :

```nginx
server {
    listen 80;
    server_name ton-domaine.com;

    location /static/ {
        root /var/www/affinite;
    }

    location / {
        proxy_pass http://unix:/run/affinite.sock;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
    }
}
```

```bash
# Activer et démarrer
sudo systemctl enable affinite && sudo systemctl start affinite
sudo ln -s /etc/nginx/sites-available/affinite /etc/nginx/sites-enabled/
sudo nginx -t && sudo systemctl reload nginx
```

---

## 5. Variables d'environnement (bonne pratique)

Créer un fichier `.env` (ne jamais commiter) :

```
SECRET_KEY=une-cle-aleatoire-longue
DEBUG=False
```

Charger dans `app.py` :

```python
import os
from dotenv import load_dotenv

load_dotenv()

app = Flask(__name__)
app.config['SECRET_KEY'] = os.environ.get('SECRET_KEY', 'dev-key')
app.config['DEBUG'] = os.environ.get('DEBUG', 'False') == 'True'
```

Ajouter `python-dotenv` dans `requirements.txt`.

---

## 6. Checklist avant mise en production

- [ ] `DEBUG=False` en production
- [ ] `SECRET_KEY` aléatoire et sécurisée
- [ ] `.env` dans `.gitignore`
- [ ] `requirements.txt` à jour (`pip freeze > requirements.txt`)
- [ ] Tester `gunicorn app:app` en local avant de déployer
- [ ] HTTPS activé (Let's Encrypt si VPS, automatique sur Render/PythonAnywhere)

---

## Résumé — Quel hébergeur choisir ?

| Hébergeur | Coût | Facilité | Adapté à |
|-----------|------|----------|----------|
| **PythonAnywhere** | Gratuit | ⭐⭐⭐⭐⭐ | Débutants, projets Flask simples |
| **Render** | Gratuit | ⭐⭐⭐⭐ | Projets avec Git, CI/CD |
| **VPS (Ubuntu)** | ~5$/mois | ⭐⭐ | Contrôle total, projets avancés |

Pour ton projet actuel (site statique HTML/CSS/JS), **PythonAnywhere** est la solution la plus rapide à mettre en place.

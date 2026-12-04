# Deploy gratuito no PythonAnywhere

Este guia publica o projeto como uma aplicação Flask WSGI no domínio gratuito `seu-usuario.pythonanywhere.com`.

## Compatibilidade e limites do plano

- O projeto usa Flask 3.1.3, Flask-SQLAlchemy 3.1.1 e SQLAlchemy 2.1.1. O PythonAnywhere lista Python até 3.13 para as imagens atuais; use Python 3.13, não o Python 3.14 citado no README de desenvolvimento. As versões atuais de Flask e SQLAlchemy deste projeto aceitam Python 3.13.
- O app usa SQLite em `instance/banco.db`, criado automaticamente ao importar a aplicação. Não precisa de MySQL. A conta gratuita nova não inclui MySQL.
- Há páginas HTML, CSS e JavaScript locais (`templates/` e `static/`). O mapeamento `/static/` é opcional, mas recomendado para servir esses arquivos fora do worker Python.
- A aplicação não chama APIs externas, não depende de serviços externos, WebSockets, workers contínuos ou tarefas agendadas. Não precisa solicitar acesso externo à allowlist.
- A página oficial de contas gratuitas informa 100 segundos de CPU, 512 MiB de armazenamento, uma aplicação web com um worker e expiração de um mês, além de duas consoles. A disponibilidade e os limites podem mudar; confirme-os no painel antes de publicar. O prazo de um mês significa que a URL gratuita não deve ser tratada como hospedagem permanente sem manutenção da conta.
- O SQLite é adequado para o uso simples deste projeto, mas fica no armazenamento da conta. Faça cópia de segurança antes de substituir arquivos ou executar manutenção; não coloque `instance/banco.db` em um repositório público.

## 1. Criar a conta gratuita

1. Acesse [PythonAnywhere](https://www.pythonanywhere.com/) e crie uma conta **Beginner/free**. Não selecione um plano pago nem informe cartão para seguir este tutorial.
2. Confirme o e-mail, entre no painel e anote seu nome de usuário e região. A URL pública será `https://SEU-USUARIO.pythonanywhere.com` no sistema dos EUA ou `https://SEU-USUARIO.eu.pythonanywhere.com` no sistema da UE. O PythonAnywhere informa que fornece certificado HTTPS para esses subdomínios.
3. Confira na página **Account** a imagem de sistema e as versões Python disponíveis. Escolha Python 3.13 ao criar o app, se estiver disponível na conta.

## 2. Enviar o projeto

### Opção A: GitHub

Se o repositório estiver público ou você já tiver configurado acesso SSH no PythonAnywhere, abra **Consoles → Bash** e execute:

```bash
cd ~
git clone https://github.com/ArthurB0rges/pythonProject.git
cd ~/pythonProject
```

Para repositório privado, configure acesso autenticado sem incluir tokens na URL, no histórico do shell ou no código. Como alternativa, faça upload manual.

### Opção B: upload manual

Na aba **Files**, crie uma pasta como `pythonProject` no diretório home e envie os arquivos do projeto. Inclua `app.py`, `extensions.py`, `controller/`, `dao/`, `data/`, `model/`, `templates/`, `static/`, `requirements.txt` e `pythonanywhere_wsgi.py`. Não envie `.venv/`, `__pycache__/` ou credenciais. A pasta `instance/` pode ser criada automaticamente pela aplicação; se estiver migrando um banco existente, transfira uma cópia de segurança conscientemente.

## 3. Criar ambiente virtual e instalar dependências

Em uma console Bash:

```bash
mkvirtualenv --python=/usr/bin/python3.13 eventos-venv
workon eventos-venv
cd ~/pythonProject
python --version
python -m pip install -r requirements.txt
```

Se o comando de Python 3.13 não existir, consulte **Account → System Image** e a lista de versões suportadas. Use uma versão comum entre o seletor da aba **Web** e o comando `mkvirtualenv`; não use 3.14 enquanto ela não constar na documentação/painel do PythonAnywhere.

## 4. Configurar a chave secreta

Gere uma chave aleatória na console:

```bash
python -c 'import secrets; print(secrets.token_hex(32))'
```

Copie o resultado para uso somente no arquivo WSGI privado do servidor. Não o salve no GitHub, em `requirements.txt`, neste repositório ou em mensagens públicas. O projeto lê `SECRET_KEY` do ambiente; se ela não estiver definida, gera uma chave temporária que invalida sessões após reinícios.

## 5. Criar a aplicação Web e apontar o WSGI

1. Abra **Web → Add a new web app**. Escolha o domínio gratuito da sua região (`SEU-USUARIO.pythonanywhere.com` ou `SEU-USUARIO.eu.pythonanywhere.com`), confirme e selecione **Manual configuration** (não crie um app Flask de exemplo separado). Escolha Python 3.13.
2. Na seção **Virtualenv**, informe `eventos-venv` e confirme o caminho exibido.
3. Em **Code**, abra o arquivo WSGI indicado pelo painel. Substitua o conteúdo pelo bloco abaixo, ajustando o nome de usuário e o diretório do projeto. Troque o valor de `SECRET_KEY` pelo valor recém-gerado:

```python
import os
import sys

project_path = "/home/SEU-USUARIO/pythonProject"
if project_path not in sys.path:
    sys.path.insert(0, project_path)

os.environ["SECRET_KEY"] = "COLE-AQUI-A-CHAVE-ALEATORIA"

from pythonanywhere_wsgi import application
```

O `pythonanywhere_wsgi.py` versionado calcula o caminho do projeto e chama `create_app()`. O bloco do painel mantém a chave secreta fora do repositório. Restrinja o acesso à conta e não publique o conteúdo desse arquivo.

## 6. Arquivos estáticos

Na aba **Web**, seção **Static files**, adicione:

| URL | Diretório |
| --- | --- |
| `/static/` | `/home/SEU-USUARIO/pythonProject/static` |

Substitua `SEU-USUARIO` pelo seu usuário. Esse mapeamento é opcional, mas recomendado; os templates já referenciam os arquivos com `url_for('static', ...)`. Após alterações, use **Reload** no painel.

## 7. Banco e conta de coordenação

Ao carregar a aplicação pela primeira vez, o ponto WSGI cria `instance/` se necessário e as tabelas SQLite são criadas em `~/pythonProject/instance/banco.db`. O diretório deve continuar gravável pela aplicação. Se você já tem dados em outro ambiente, faça cópia segura do SQLite e transfira o banco para esse caminho antes da primeira inicialização; não sobrescreva um banco existente.

Para criar a conta de coordenação, use uma console Bash, ative o mesmo ambiente virtual e rode:

```bash
workon eventos-venv
cd ~/pythonProject
python -m flask --app app criar-admin --email coordenacao@exemplo.com
```

O comando solicitará a senha sem exibi-la. Use um e-mail seu e uma senha forte. O cadastro pela página cria contas comuns; apenas a conta de coordenação pode excluir eventos.

## 8. Publicar e abrir a URL

Volte à aba **Web**, confira a versão Python, o caminho do virtualenv e o arquivo WSGI, e clique **Reload**. Acesse o subdomínio HTTPS da sua região, crie/abra sua conta e confira as páginas e os recursos CSS/JavaScript.

Uma conta Beginner tem uma aplicação web e um worker. O plano publicado informa expiração de um mês; acompanhe os avisos e a validade exibidos na conta para manter o site disponível. Este projeto não usa processos em segundo plano nem WebSockets.

## 9. Logs e resolução de problemas

Na aba **Web**, abra os links de **Error log** e **Server log**. Consulte o error log primeiro para erros de importação, configuração e banco. Depois de corrigir um problema no WSGI ou no código, clique **Reload**.

- **ImportError / No module named ...**: confirme o caminho do projeto no WSGI, a versão Python e o virtualenv da aba Web; reative o ambiente e rode `python -m pip install -r requirements.txt`.
- **Erro 502/504 ou falha ao carregar**: leia o traceback no error log; verifique que o WSGI importa `application` e não inicia `app.run()`.
- **Erro no SQLite ou banco vazio**: confirme que `~/pythonProject/instance` existe e é gravável; verifique se o banco enviado está no caminho certo e se não foi substituído.
- **CSS/JavaScript 404**: confirme que `/static/` mapeia para a pasta `static` correta e recarregue a aplicação. Teste uma URL de arquivo como `/static/style.css`.
- **Sessão termina após reinício**: confirme que a mesma `SECRET_KEY` continua no arquivo WSGI e que não foi alterada.
- **403 ao acessar serviço externo**: este projeto não precisa de serviços externos. Se uma integração for adicionada no futuro, a conta gratuita só permite destinos que constem na allowlist oficial; não presuma acesso irrestrito.
- **Quota/CPU excedida**: consulte o painel de uso gratuito; o plano tem limites de CPU e disco. Arquivos estáticos mapeados reduzem trabalho do worker.

## 10. Atualizar o projeto

Com GitHub, na console Bash:

```bash
cd ~/pythonProject
git pull
workon eventos-venv
python -m pip install -r requirements.txt
```

Com upload manual, envie os arquivos alterados sem apagar `instance/banco.db` nem o arquivo WSGI privado do painel. Se houver dependências novas, atualize `requirements.txt` e reinstale-as no virtualenv. Em ambos os casos, abra **Web** e clique **Reload**. Faça uma cópia do banco antes de atualizações que alterem modelos ou dados.

## Referências oficiais consultadas

- [Recursos de contas gratuitas](https://help.pythonanywhere.com/pages/FreeAccountsFeatures/)
- [Versões de Python suportadas](https://help.pythonanywhere.com/pages/PythonVersions/)
- [Configuração de aplicações Flask](https://help.pythonanywhere.com/pages/Flask/)
- [Mapeamento de arquivos estáticos](https://help.pythonanywhere.com/pages/StaticFiles/)
- [Acesso externo/allowlist em contas gratuitas](https://help.pythonanywhere.com/pages/403ForbiddenError/)
- [Flask 3.1.3 no PyPI](https://pypi.org/project/Flask/3.1.3/)
- [SQLAlchemy 2.1.1 no PyPI](https://pypi.org/project/SQLAlchemy/2.1.1/)

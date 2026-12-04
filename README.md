# Eventos Acadêmicos

Aplicação web para organizar eventos acadêmicos. O sistema permite criar uma conta, entrar, cadastrar e editar eventos, consultar os dados por uma API REST e controlar quem pode excluir registros.

## Etapa 4 — API pública de CEP

No cadastro ou na edição de eventos, informe um CEP (por exemplo, `01001-000`) e clique em **Consultar CEP**. A aplicação consulta o [ViaCEP](https://viacep.com.br/) por HTTPS e exibe logradouro, bairro, cidade e UF. Clique em **Usar endereço no local** para preencher o campo Local, depois complete o número e a sala antes de salvar o evento.

A consulta é feita pelo navegador, sem chave de API ou nova dependência. O CEP é opcional e não é armazenado: o endereço escolhido é salvo no campo Local existente e aparece na lista completa de eventos. CEP inválido, inexistente ou falha na consulta geram mensagens na tela; o preenchimento manual continua disponível. Sem JavaScript, use o campo Local diretamente.

Verificação automatizada: `node checks/cep.check.cjs`.

O banco `instance/banco.db` é ignorado pelo Git e foi removido do índice com `git rm --cached instance/banco.db`, preservando o arquivo local. Esse comando não remove o banco de commits anteriores.

## O que o sistema faz

- Cadastra, lista, edita e exclui eventos com nome, data, local e número de vagas.
- Usa contas com senha armazenada como hash. Qualquer pessoa pode criar uma conta comum; somente uma conta de coordenação (perfil `admin`) pode excluir eventos.
- Oferece páginas HTML e uma API JSON em `/api/eventos`.
- Guarda os dados em um banco SQLite local, criado automaticamente na primeira inicialização.
- Permite escolher a exibição compacta ou completa da lista.

## Requisitos

- Python 3.14 (versão usada no desenvolvimento deste projeto).
- PowerShell no Windows ou um terminal equivalente.
- Dependências listadas em [`requirements.txt`](requirements.txt).

## Como executar

No PowerShell, entre na pasta que contém `app.py` e `requirements.txt` e execute:

```powershell
python --version
python -m venv .venv
.\.venv\Scripts\Activate.ps1
python -m pip install -r requirements.txt
python app.py
```

Abra [http://127.0.0.1:5000](http://127.0.0.1:5000), crie uma conta em **Criar conta** e entre. O arquivo do banco SQLite é criado em `instance/banco.db`. Para encerrar o servidor, pressione `Ctrl+C`.

Se o PowerShell impedir a ativação do ambiente virtual, execute os comandos pelo Python dele diretamente:

```powershell
.\.venv\Scripts\python.exe -m pip install -r requirements.txt
.\.venv\Scripts\python.exe app.py
```

Para criar uma conta de coordenação, abra outro terminal na pasta do projeto. O comando solicita e confirma a senha; use um e-mail ainda não cadastrado:

```powershell
.\.venv\Scripts\python.exe -m flask --app app criar-admin --email coordenacao@exemplo.com
```

Também é possível informar um nome diferente com `--nome`. Depois, entre no sistema com as credenciais criadas.

## Configuração

| Variável | Obrigatória | Descrição |
| --- | --- | --- |
| `SECRET_KEY` | Não para desenvolvimento; recomendada em produção | Chave usada pelo Flask para assinar cookies de sessão. Se não for definida, o aplicativo gera uma chave aleatória ao iniciar; nesse caso, as sessões existentes deixam de valer após reiniciar o processo. Em produção, configure uma chave aleatória e estável no ambiente do servidor. |

No PowerShell, a chave pode ser definida para a sessão atual antes de iniciar a aplicação:

```powershell
$env:SECRET_KEY = "substitua-por-uma-chave-aleatoria-e-secreta"
python app.py
```

O banco usa SQLite e a URI padrão `sqlite:///banco.db`; com a configuração padrão do Flask-SQLAlchemy, o arquivo fica em `instance/banco.db`. Não é necessária variável de ambiente para o banco. O diretório `instance/` é gerado localmente e não deve ser publicado como código-fonte.

## Estrutura do projeto

```text
.
├── app.py                    # Cria e configura a aplicação Flask
├── extensions.py              # Instância compartilhada do SQLAlchemy
├── requirements.txt           # Dependências Python
├── controller/                # Rotas HTML, autenticação, validação e API
├── dao/                       # Operações de leitura e gravação no banco
├── model/                     # Modelos de evento, usuário e inscrições
├── templates/                 # Páginas HTML com Jinja
├── static/                    # CSS e JavaScript do navegador
├── assets/                    # Recursos visuais e diagrama do sistema
├── data/                      # Dados auxiliares em memória
└── instance/                  # Banco SQLite gerado localmente
```

## API REST

As rotas da API exigem que o usuário esteja autenticado pela sessão do sistema. Crie uma conta e faça login pela interface antes de usá-las no mesmo cliente.

| Método | Rota | Ação |
| --- | --- | --- |
| `GET` | `/api/eventos` | Lista eventos |
| `GET` | `/api/eventos/<id>` | Consulta um evento |
| `POST` | `/api/eventos` | Cria um evento |
| `PUT` | `/api/eventos/<id>` | Atualiza os campos de um evento |
| `DELETE` | `/api/eventos/<id>` | Exclui um evento (somente coordenação) |

POST e PUT recebem JSON com `nome` e `data` (`AAAA-MM-DD`). `local` e `vagas` são opcionais. A API responde com JSON e códigos HTTP adequados para sucesso e erros de validação, autenticação e autorização.

## Publicação

O repositório do projeto está em [github.com/ArthurB0rges/pythonProject](https://github.com/ArthurB0rges/pythonProject). Para publicar uma versão em um servidor compatível com Python:

1. Envie o código ao repositório Git e configure o servidor para obter essa versão.
2. Instale as dependências com `python -m pip install -r requirements.txt`.
3. Configure `SECRET_KEY` como variável de ambiente secreta e persistente.
4. Garanta que o processo tenha permissão para gravar e preservar o banco SQLite em `instance/`.
5. Inicie a aplicação com um servidor WSGI adequado ao ambiente de hospedagem, apontando para `app:create_app()`. O comando `python app.py` é destinado à execução local e desenvolvimento.
6. Crie a conta de coordenação no ambiente publicado usando `flask --app app criar-admin --email ...` e informe a senha quando solicitado.

O projeto não inclui configuração específica de um provedor de hospedagem. A forma de instalar o servidor WSGI e configurar o processo depende da plataforma escolhida.

## Autoria

Projeto desenvolvido por **Arthur Borges**.

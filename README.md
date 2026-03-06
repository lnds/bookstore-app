# BookStore App - Aplicacion Vulnerable (Educativa)

**ADVERTENCIA: Esta aplicacion contiene vulnerabilidades de seguridad INTENCIONALES. Es exclusivamente para fines educativos. NO usar en produccion ni exponerla a internet.**

## Proposito

Este proyecto fue creado con fines educativos para practicar analisis de seguridad en aplicaciones web. Permite identificar vulnerabilidades usando herramientas como:

- **cdxgen** - Generacion de SBOM (Software Bill of Materials)
- **Dependency-Track** - Analisis de componentes y vulnerabilidades conocidas (CVEs)
- **Analisis manual y asistido por IA** - Revision de codigo fuente

## Ejecutar localmente

```bash
npm install
npm start
# Abre http://localhost:3000
```

### Con Docker

```bash
docker build -t bookstore-app .
docker run -p 3000:3000 bookstore-app
```

### Credenciales por defecto

| Usuario  | Password  | Rol      |
|----------|-----------|----------|
| admin    | admin123  | admin    |
| usuario  | password  | customer |

## Tecnologias

- Node.js + Express
- SQLite
- EJS (templates)
- Dependencias intencionalmente desactualizadas

## Tipos de vulnerabilidades incluidas

- SQL Injection
- Cross-Site Scripting (XSS) reflejado y almacenado
- Remote Code Execution (RCE)
- Prototype Pollution
- Path Traversal
- Deserializacion insegura
- Autenticacion y autorizacion deficientes
- Criptografia debil (MD5 sin salt)
- Secrets hardcodeados
- Exposicion de informacion sensible
- Dependencias con CVEs conocidos

## Licencia

Uso exclusivamente educativo.

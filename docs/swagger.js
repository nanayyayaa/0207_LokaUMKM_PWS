const express = require('express');
const openapiSpec = require('./openapi.json');

const router = express.Router();

const SWAGGER_UI_VERSION = '5.36.0';
const SWAGGER_UI_BASE = `https://cdn.jsdelivr.net/npm/swagger-ui-dist@${SWAGGER_UI_VERSION}`;

router.get('/openapi.json', (req, res) => {
  res.setHeader('Content-Type', 'application/json');
  res.status(200).json(openapiSpec);
});

router.get('/api-docs', (req, res) => {
  const html = `<!DOCTYPE html>
<html lang="id">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>LokaUMKM API - Swagger UI</title>
  <link rel="stylesheet" href="${SWAGGER_UI_BASE}/swagger-ui.css" />
  <style>
    body { margin: 0; background: #fafafa; }
  </style>
</head>
<body>
  <div id="swagger-ui"></div>
  <script src="${SWAGGER_UI_BASE}/swagger-ui-bundle.js"></script>
  <script src="${SWAGGER_UI_BASE}/swagger-ui-standalone-preset.js"></script>
  <script>
    window.onload = function () {
      window.ui = SwaggerUIBundle({
        url: '/openapi.json',
        dom_id: '#swagger-ui',
        deepLinking: true,
        presets: [
          SwaggerUIBundle.presets.apis,
          SwaggerUIStandalonePreset
        ],
        layout: 'StandaloneLayout'
      });
    };
  </script>
</body>
</html>`;

  res.setHeader('Content-Type', 'text/html; charset=utf-8');
  res.status(200).send(html);
});

module.exports = router;

const express = require('express');
const fetch = require('node-fetch'); // npm install node-fetch@2
const path = require('path');

const app = express();
const PORT = process.env.PORT || 8080;

// Serve frontend
app.use(express.static(path.join(__dirname, 'public')));

// Full Proxy endpoint
app.get('/proxy', async (req, res) => {
    let url = req.query.url;
    if(!url) return res.status(400).send('No URL provided');
    try {
        const response = await fetch(url, { headers: { 'User-Agent': 'Mozilla/5.0' }});
        const contentType = response.headers.get('content-type') || 'text/html';
        res.set('Content-Type', contentType);

        let body = await response.text();

        if(contentType.includes('text/html')) {
            body = body.replace(/(href|src)="(?!http)([^"]*)"/g, (m,p,link) => {
                const newLink = new URL(link, url).href;
                return `${p}="${newLink}"`;
            });
        }

        res.send(body);
    } catch(e) {
        res.status(500).send('Failed to fetch URL');
    }
});

app.listen(PORT, () => {
    console.log(`Full Proxy running on http://localhost:${PORT}`);
});

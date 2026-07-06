import jsonServer from 'json-server';

const server = jsonServer.create();
const router = jsonServer.router('db.json');
const middlewares = jsonServer.defaults();

server.use(middlewares);

server.get('/devices', (req, res, next) => {
    const q = req.query.q;

    if (!q) {
        return router(req, res, next);
    }

    const devices = router.db.get('devices').value();

    const result = devices.filter(device =>
        device.name?.toLowerCase().includes(q.toLowerCase()) ||
        device.code?.toLowerCase().includes(q.toLowerCase())
    );

    res.json(result);
});

server.use(router);

server.listen(3000, () => {
    console.log('JSON Server running on port 3000');
});

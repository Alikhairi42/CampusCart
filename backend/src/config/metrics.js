const client  = require("prom-client");

client.collectDefaultMetrics();

const httpRequestTotal = new client.Counter({
    name: "http_requests_total",
    help: "Total HTTP requests",
    labelNames: ["method", "route", "status"],});

const httpDuration = new client.Histogram({
    name: "http_request_duration_seconds",
    help: "HTTP request duration in seconds",
    labelNames: ["method", "route", "status"],
    buckets: [0.01, 0.05, 0.1, 0.3, 0.5, 1, 2],
})

function  metricsMiddlware (req,res,next){
    const stop = httpDuration.startTimer();
    res.on("finish" , (){
        const route =  req.route ? req.baseUrl + req.route.path : "unmatched";
        const labels = { method: req.method , route , status : res.statusCode };
        httpRequestTotal.inc(labels);
        stop(labels);
    });
    next();
}

async function metricsHandler(req, res) {
  res.set("Content-Type", client.register.contentType);
  res.end(await client.register.metrics());
}
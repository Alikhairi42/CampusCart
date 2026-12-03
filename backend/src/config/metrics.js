const client = require("prom-client");
const prisma = require("./prisma");

// Node internals for free: memory, CPU, event loop lag...
client.collectDefaultMetrics();

// Counter: only goes up. "How many requests so far?"
const httpRequestsTotal = new client.Counter({
  name: "http_requests_total",
  help: "Total HTTP requests",
  labelNames: ["method", "route", "status"],
});
// Histogram: "how long did requests take?" (buckets in seconds)
const httpDuration = new client.Histogram({
  name: "http_request_duration_seconds",
  help: "HTTP request duration in seconds",
  labelNames: ["method", "route", "status"],
  buckets: [0.01, 0.05, 0.1, 0.3, 0.5, 1, 2],
});

function metricsMiddleware (req,res,next){
  const timer = httpDuration.startTimer();
  res.on ("finish", () => {
    const labels  = {
      method : req.method,
      route : req.route ? req.baseUrl + req.route.path : "unmatched",
      status : res.statusCode,
    };
    httpRequestsTotal.inc(labels);
    timer(labels);
  });
  next();
}
// The endpoint handler: returns all metrics as text
  async function metricsHandler(req, res) {
    res.set("Content-Type", client.register.contentType);
    await updateBusinessMetrics();
    res.end(await client.register.metrics());
  }
module.exports = { metricsMiddleware, metricsHandler};
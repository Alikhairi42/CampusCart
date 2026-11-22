const client = require("prom-client");
const prisma = require("./prisma");
const { method } = require("lodash");


// Node internals for free: memory, CPU, event loop lag...
client.collectDefaultMetrics();

// Counter: only goes up. "How many requests so far?"
const httpRequestsTotal = new client.Counter({
  name: "http_requests_total",
  help: "Total HTTP requests",
  labelNames: ["method", "route", "status"],
});

const  productsTotal = new client.Gauge({
  name : "campuscart_products_total",
  help : "Number of products in the database",
})
const  usersTotal = new client.Gauge({
  name : "campuscart_users_total",
  help: "Number of registered users",
})

async function updateBusinessMetrics() {
  try {
    const n_prod  = await prisma.product.count(); // we do count the number of  product in  the db
    const n_user = await prisma.user.count();
    productsTotal.set(n_prod); // we set it in our  object 
    usersTotal.set(n_user);
  }
  catch(err){
    console.error("business metrics update failed:", err.message);
  }
}

// Histogram: "how long did requests take?" (buckets in seconds)
const httpDuration = new client.Histogram({
  name: "http_request_duration_seconds",
  help: "HTTP request duration in seconds",
  labelNames: ["method", "route", "status"],
  buckets: [0.01, 0.05, 0.1, 0.3, 0.5, 1, 2],
});

// Middleware: runs on EVERY request, measures it when the response finishes
function metricsMiddleware (req,res,next){
  const stop = httpDuration.startTimer();
  res.on ("finish", () => {
    const labels  = {
      method : req.method,
      route : req.route ? req.baseUrl + req.route.path : "unmatched",
      status : res.statusCode,
    };
    httpRequestsTotal.inc(labels);
    stop(labels);
  });
  next();
}

// The endpoint handler: returns all metrics as text
  async function metricsHandler(req, res) {
    res.set("Content-Type", client.register.contentType);
    await updateBusinessMetrics();
    res.end(await client.register.metrics());
  }

module.exports = { metricsMiddleware, metricsHandler , updateBusinessMetrics };
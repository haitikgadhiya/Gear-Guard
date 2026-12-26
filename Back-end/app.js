const express = require("express");
const cors = require("cors");
const access = require("./access");

const userRoutes = require("./routes/Userroutes");
const authRoutes = require("./routes/authroutes");
const forgotRoutes = require("./routes/forgotroutes");
const workCenterRoutes = require("./routes/workCenterRoutes");
const teamRoutes = require("./routes/teamRoutes");
const maintenanceRoutes = require("./routes/maintenanceRoutes");
const requestRoutes = require("./routes/requestRoutes");
const equipmentRoutes = require("./routes/equipmentRoutes");

const app = express();
app.disable("x-powered-by");

app.use(cors());
app.use(express.json());

app.get("/", (req, res) => {
  res.send("GearGuard Backend Running");
});

app.use('/api', (req,res,next) => {
  if (req.method === 'POST' && ['/users','/login','/check-email','/reset-password'].includes(req.path))
    return access.validateAccount(req,res,next)
  return access.requireSession(req,res,next)
})
app.use('/api', (req,res,next) => {
  const record = req.path.match(/^\/(maintenance|teams|requests|workcenters)\/([^/]+)\/?$/i)
  if (record && !/^\/maintenance\/dashboard\/?$/i.test(req.path) && !require('mongoose').isObjectIdOrHexString(record[2]))
    return res.status(400).json({message:'Invalid record ID'})
  if (req.query.search !== undefined && (typeof req.query.search !== 'string' || req.query.search.length > 100))
    return res.status(400).json({message:'Invalid search'})
  next()
})
app.use("/api", userRoutes);
app.use("/api", authRoutes);
app.use("/api", forgotRoutes);
app.use("/api", workCenterRoutes);
app.use("/api", teamRoutes);
app.use("/api/maintenance", maintenanceRoutes);
app.use("/api/requests", requestRoutes);
app.use("/api/equipment", equipmentRoutes);

app.use((error, req, res, next) => {
  if (res.headersSent) return next(error)
  const status = error.code === 11000 ? 409 : error.status || (['ValidationError','CastError'].includes(error.name) ? 400 : 500)
  res.status(status).json({message: status === 409 ? 'Duplicate record' : status === 400 ? 'Invalid input' : 'Request failed'})
})

module.exports = app;

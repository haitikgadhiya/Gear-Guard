const Maintenance = require("../models/Maintenance");

exports.createRequest = async (req, res) => {
  try {
    const newRequest = new Maintenance(req.body);
    const savedRequest = await newRequest.save();
    res.status(201).json(savedRequest);
  } catch (error) {
    res.status(400).json({ message: "Unable to process request" });
  }
};

exports.getAllRequests = async (req, res) => {
  try {
    const search = req.query.search?.replace(/[^a-zA-Z0-9 ]/g, char => "\\" + char);
    let query = {};
    if (search) {
      query = {
        $or: [
          { subject: { $regex: search, $options: "i" } },
          { name: { $regex: search, $options: "i" } },
          { technician: { $regex: search, $options: "i" } },
          { category: { $regex: search, $options: "i" } }
        ]
      };
    }
    const requests = await Maintenance.find(query).sort({ scheduledDate: 1 });
    res.status(200).json(requests);
  } catch (error) {
    res.status(500).json({
      message: "Failed to fetch requests"
    });
  }
};

exports.updateRequestStatus = async (req, res) => {
  try {
    const { status } = req.body || {};
    if (!status) return res.status(400).json({message:"Status required"});

    const updatedRequest = await Maintenance.findByIdAndUpdate(
      req.params.id,
      { status: status },
      { returnDocument: "after", runValidators: true }
    );

    if (!updatedRequest) {
      return res.status(404).json({ message: "Request not found" });
    }

    res.status(200).json(updatedRequest);
  } catch (error) {
    res.status(400).json({ message: "Update failed" });
  }
};

exports.getRequestById = async (req, res) => {
  try {
    const request = await Maintenance.findById(req.params.id);
    if (!request) return res.status(404).json({ message: "Not found" });
    res.status(200).json(request);
  } catch (error) {
    res.status(500).json({ message: "Error fetching details" });
  }
};

exports.getDashboardData = async (req, res) => {
  try {
    const search = req.query.search?.replace(/[^a-zA-Z0-9 ]/g, char => "\\" + char);

    let query = {};
    if (search) {
      query = {
        $or: [
          { subject: { $regex: search, $options: "i" } },
          { name: { $regex: search, $options: "i" } },
          { technician: { $regex: search, $options: "i" } }
        ]
      };
    }
    const requests = await Maintenance.find(query).sort({ createdAt: -1 });
    const activeCount = await Maintenance.countDocuments({status:"in_progress"});
    const pendingCount = await Maintenance.countDocuments({ status: "new" });
    const overdueCount = await Maintenance.countDocuments({
      status: { $in: ["new", "in_progress"] },
      scheduledDate: { $lt: new Date() }
    });

    const criticalCount = await Maintenance.countDocuments({ priority: 3 });

    res.status(200).json({
      requests,
      stats: {
        criticalUnits: criticalCount,
        activeCount,
        pendingRequests: pendingCount,
        overdueRequests: overdueCount
      }
    });
  } catch (error) {
    res.status(500).json({ message: "Unable to process request" });
  }
};

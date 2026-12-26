const Maintenance = require("../models/Maintenance");
exports.getTestActivityDetail = require("./maintenanceController").getRequestById;
exports.updateRequestStatus = async (req, res) => {
    try {
        const { team, technician } = req.body || {};
        if (typeof team !== "string" || !team.trim() || typeof technician !== "string") return res.status(400).json({message:"Team and technician required"});
        const updateData = { team, technician };
        const updatedRequest = await Maintenance.findByIdAndUpdate(
            req.params.id,
            updateData,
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
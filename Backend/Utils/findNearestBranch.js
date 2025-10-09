const Branch = require("../Model/BranchModel");
const { getCoords } = require("./geocode"); // Update path if needed

async function findNearestBranch(address) {
  const userCoords = await getCoords(address);
  
  if (!userCoords) return null;

  const branch = await Branch.findOne({
    location: {
      $near: {
        $geometry: { type: "Point", coordinates: userCoords }
      }
    }
  });
  return branch ? branch._id : null;
}

module.exports = findNearestBranch;

const Employe = require("../models/Employe");
const { lireImage } = require("../services/photosChiffrees");

const voirPhoto = async (req, res) => {
  try {
    const employe = await Employe.findById(req.params.id).select("photo");
    const url = employe?.photo?.[Number(req.params.index)];
    if (!url?.startsWith("http")) return res.status(404).json({ message: "Photo introuvable" });
    res.set("Cache-Control", "private, no-store").type("image/jpeg").send(await lireImage(url));
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Photo illisible" });
  }
};

module.exports = { voirPhoto };

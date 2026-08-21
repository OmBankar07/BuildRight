import PDFDocument from 'pdfkit';
import { asyncHandler } from '../../middleware/errorHandler.js';
import AIEstimate from '../../models/AIEstimate.model.js';
import { getPagination, buildMeta } from '../../utils/pagination.js';

// @route POST /api/estimator/pdf
// Body: { input: {...}, materials: [...], total, totalArea }
// Streams a PDF report back to the client and (if authenticated) saves the estimate.
export const generateEstimatePDF = asyncHandler(async (req, res) => {
  const { input = {}, materials = [], total = 0, totalArea = 0 } = req.body;

  if (req.user) {
    await AIEstimate.create({
      user: req.user._id,
      projectType: input.projectType,
      area: input.area,
      floors: input.floors,
      quality: input.quality,
      budget: input.budget,
      materials,
      totalCost: total,
    });
  }

  const doc = new PDFDocument({ margin: 50 });
  res.setHeader('Content-Type', 'application/pdf');
  res.setHeader('Content-Disposition', 'attachment; filename=BuildRight-Estimate.pdf');
  doc.pipe(res);

  doc.fontSize(22).fillColor('#0a1530').text('BuildRight', { continued: true }).fillColor('#f7941d').text(' Estimate Report');
  doc.moveDown(0.3).fontSize(10).fillColor('#666').text('AI Material Estimator — buildright.com');
  doc.moveDown(1.5);

  doc.fontSize(13).fillColor('#0a1530').text('Project Summary');
  doc.moveDown(0.3).fontSize(10).fillColor('#333');
  doc.text(`Project Type: ${input.projectType || '-'}`);
  doc.text(`Total Built-up Area: ${totalArea} sqft`);
  doc.text(`Floors: ${input.floors || '-'}`);
  doc.text(`Material Quality: ${input.quality || '-'}`);
  doc.moveDown(1);

  doc.fontSize(13).fillColor('#0a1530').text('Estimated Materials');
  doc.moveDown(0.5);
  materials.forEach((m) => {
    doc.fontSize(10).fillColor('#333').text(`${m.name}  —  ${m.qty}  —  Rs. ${Number(m.cost).toLocaleString('en-IN')}`);
  });

  doc.moveDown(1);
  doc.fontSize(14).fillColor('#f7941d').text(`Total Estimated Cost: Rs. ${Number(total).toLocaleString('en-IN')}`);

  doc.moveDown(2);
  doc.fontSize(8).fillColor('#999').text('This is an AI-generated estimate based on standard regional rates. Actual costs may vary.');

  doc.end();
});

// @route GET /api/estimator/history  (protected — logged-in user's saved estimates)
export const listHistory = asyncHandler(async (req, res) => {
  const { page, limit, skip } = getPagination(req.query, 10);
  const filter = { user: req.user._id };
  const [items, total] = await Promise.all([
    AIEstimate.find(filter).sort({ createdAt: -1 }).skip(skip).limit(limit),
    AIEstimate.countDocuments(filter),
  ]);
  res.json({ data: items, meta: buildMeta(total, page, limit) });
});

// @route DELETE /api/estimator/history/:id
export const deleteHistoryItem = asyncHandler(async (req, res) => {
  const item = await AIEstimate.findOneAndDelete({ _id: req.params.id, user: req.user._id });
  if (!item) return res.status(404).json({ message: 'Estimate not found' });
  res.json({ message: 'Estimate removed from history' });
});

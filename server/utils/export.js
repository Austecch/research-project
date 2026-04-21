const { Document, Packer, Paragraph, TextRun, HeadingLevel, AlignmentType } = require("docx");
const { saveAs } = require("file-saver");
const fs = require("fs");
const path = require("path");

async function generateProjectDocx(project, chapters) {
  const children = [];

  // Title
  children.push(
    new Paragraph({
      text: project.title,
      heading: HeadingLevel.HEADING_1,
      alignment: AlignmentType.CENTER,
      spacing: { after: 400 },
    })
  );

  // Metadata
  children.push(
    new Paragraph({
      children: [
        new TextRun({ text: `University: ${project.university || "N/A"}`, bold: true }),
      ],
      spacing: { after: 200 },
    })
  );

  children.push(
    new Paragraph({
      children: [
        new TextRun({ text: `Department: ${project.department || "N/A"}`, bold: true }),
      ],
      spacing: { after: 200 },
    })
  );

  children.push(
    new Paragraph({
      children: [
        new TextRun({ text: `Level: ${project.level || "N/A"}`, bold: true }),
      ],
      spacing: { after: 400 },
    })
  );

  // Chapters and sections
  for (const chapter of chapters) {
    children.push(
      new Paragraph({
        text: chapter.title,
        heading: HeadingLevel.HEADING_2,
        spacing: { before: 400, after: 200 },
      })
    );

    for (const section of chapter.sections || []) {
      if (section.content) {
        children.push(
          new Paragraph({
            text: section.title,
            heading: HeadingLevel.HEADING_3,
            spacing: { before: 200, after: 100 },
          })
        );

        const contentParagraphs = section.content.split("\n\n");
        for (const para of contentParagraphs) {
          if (para.trim()) {
            children.push(
              new Paragraph({
                text: para,
                spacing: { after: 200 },
              })
            );
          }
        }
      }
    }
  }

  // References (if any)
  const allSections = chapters.flatMap((c) => c.sections || []);
  const references = allSections.find((s) => s.title?.toLowerCase().includes("reference"));
  
  if (references?.content) {
    children.push(
      new Paragraph({
        text: "References",
        heading: HeadingLevel.HEADING_2,
        spacing: { before: 400, after: 200 },
      })
    );

    const refParagraphs = references.content.split("\n");
    for (const ref of refParagraphs) {
      if (ref.trim()) {
        children.push(
          new Paragraph({
            text: ref,
            indent: { left: 720 },
            spacing: { after: 100 },
          })
        );
      }
    }
  }

  const doc = new Document({
    sections: [{
      properties: {},
      children,
    }],
  });

  return Packer.toBuffer(doc);
}

function generateDocxBuffer(project, chapters) {
  return generateProjectDocx(project, chapters);
}

module.exports = {
  generateProjectDocx,
  generateDocxBuffer,
};
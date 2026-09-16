// Renders a completion certificate to a <canvas> and returns a PNG data
// URL. No external image/PDF library — plain Canvas 2D API.
export function renderCertificate({ name, trackLabel }) {
  const canvas = document.createElement("canvas");
  canvas.width = 1400;
  canvas.height = 990;
  const ctx = canvas.getContext("2d");

  // Background
  const gradient = ctx.createLinearGradient(0, 0, canvas.width, canvas.height);
  gradient.addColorStop(0, "#0b0f1a");
  gradient.addColorStop(1, "#1a2036");
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  // Outer border
  ctx.strokeStyle = "#ff6a3d";
  ctx.lineWidth = 6;
  ctx.strokeRect(40, 40, canvas.width - 80, canvas.height - 80);

  // Inner border
  ctx.strokeStyle = "#3a4570";
  ctx.lineWidth = 2;
  ctx.strokeRect(64, 64, canvas.width - 128, canvas.height - 128);

  ctx.textAlign = "center";

  ctx.fillStyle = "#ff6a3d";
  ctx.font = "bold 28px Georgia, serif";
  ctx.fillText("PLUG MEDIA GROUP", canvas.width / 2, 170);

  ctx.fillStyle = "#eef1fb";
  ctx.font = "bold 56px Georgia, serif";
  ctx.fillText("Certificate of Completion", canvas.width / 2, 260);

  ctx.fillStyle = "#9aa3c0";
  ctx.font = "24px Georgia, serif";
  ctx.fillText("This certifies that", canvas.width / 2, 360);

  ctx.fillStyle = "#ffffff";
  ctx.font = "bold 64px Georgia, serif";
  ctx.fillText(name || "Your Name", canvas.width / 2, 450);

  ctx.fillStyle = "#9aa3c0";
  ctx.font = "24px Georgia, serif";
  ctx.fillText("has successfully completed the", canvas.width / 2, 520);

  ctx.fillStyle = "#ff6a3d";
  ctx.font = "bold 40px Georgia, serif";
  ctx.fillText(trackLabel, canvas.width / 2, 580);

  ctx.fillStyle = "#9aa3c0";
  ctx.font = "20px Georgia, serif";
  ctx.fillText("PLUG: Pocket Closer Sales Training Program", canvas.width / 2, 630);

  const dateStr = new Date().toLocaleDateString(undefined, {
    year: "numeric",
    month: "long",
    day: "numeric",
  });
  ctx.fillStyle = "#eef1fb";
  ctx.font = "22px Georgia, serif";
  ctx.fillText(dateStr, canvas.width / 2, canvas.height - 130);

  ctx.strokeStyle = "#3a4570";
  ctx.beginPath();
  ctx.moveTo(canvas.width / 2 - 160, canvas.height - 160);
  ctx.lineTo(canvas.width / 2 + 160, canvas.height - 160);
  ctx.stroke();

  return canvas.toDataURL("image/png");
}

export function downloadCertificate({ name, trackLabel, fileName }) {
  const dataUrl = renderCertificate({ name, trackLabel });
  const link = document.createElement("a");
  link.href = dataUrl;
  link.download = fileName || "certificate.png";
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}

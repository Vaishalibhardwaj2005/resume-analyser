import html2canvas from 'html2canvas';
import { jsPDF } from 'jspdf';
import toast from 'react-hot-toast';

export const exportToPdf = async (elementId, filename = 'document.pdf') => {
  const loadingToast = toast.loading('Generating high-resolution PDF...');
  
  try {
    const element = document.getElementById(elementId);
    if (!element) {
      throw new Error('Target document element not found');
    }

    // Temporary background style adjustment for crisp export if dark mode
    const canvas = await html2canvas(element, {
      scale: 2,
      useCORS: true,
      logging: false,
      backgroundColor: '#ffffff',
      onclone: (clonedDoc) => {
        const clonedEl = clonedDoc.getElementById(elementId);
        if (clonedEl) {
          clonedEl.style.color = '#1e293b';
          clonedEl.style.background = '#ffffff';
          clonedEl.style.padding = '20px';
          // Ensure dark glass inputs render cleanly in PDF
          const inputs = clonedEl.querySelectorAll('.glass-input, textarea, input');
          inputs.forEach(inp => {
            inp.style.background = '#f8fafc';
            inp.style.color = '#0f172a';
            inp.style.border = '1px solid #cbd5e1';
          });
        }
      }
    });

    const imgData = canvas.toDataURL('image/png');
    const pdf = new jsPDF('p', 'mm', 'a4');
    
    const imgWidth = 210; // A4 size width in mm
    const pageHeight = 297; // A4 size height in mm
    const imgHeight = (canvas.height * imgWidth) / canvas.width;
    let heightLeft = imgHeight;
    let position = 0;

    pdf.addImage(imgData, 'PNG', 0, position, imgWidth, imgHeight);
    heightLeft -= pageHeight;

    while (heightLeft >= 0) {
      position = heightLeft - imgHeight;
      pdf.addPage();
      pdf.addImage(imgData, 'PNG', 0, position, imgWidth, imgHeight);
      heightLeft -= pageHeight;
    }

    pdf.save(filename);
    toast.success('PDF downloaded successfully! 📄', { id: loadingToast });
  } catch (error) {
    console.error('PDF generation error:', error);
    toast.error('Failed to export PDF: ' + (error.message || 'Unknown error'), { id: loadingToast });
  }
};

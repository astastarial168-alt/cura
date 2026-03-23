import { useRef, useState } from 'react';

export default function UploadZone({ onFiles, loading, progress }) {
  const imgRef = useRef();
  const pdfRef = useRef();
  const [drag, setDrag] = useState(false);

  function handle(fileList) {
    const files = Array.from(fileList || []);
    const ok = files.filter(f => {
      const mime = (f.type || '').toLowerCase();
      const name = (f.name || '').toLowerCase();
      return mime.startsWith('image/') ||
             mime === 'application/pdf' ||
             name.endsWith('.pdf') ||
             name.endsWith('.jpg') ||
             name.endsWith('.jpeg') ||
             name.endsWith('.png') ||
             name.endsWith('.heic') ||
             name.endsWith('.heif') ||
             name.endsWith('.webp');
    });
    if (!ok.length) {
      alert('Please select image files (JPG, PNG, HEIC) or PDF files.');
      return;
    }
    onFiles(ok);
  }

  if (loading) {
    return (
      <div className="upzone" style={{ cursor:'default', minHeight:200 }}>
        <div className="spin-wrap">
          <div className="spinner"/>
          <div style={{ fontSize:15, fontWeight:800, color:'var(--violet)', fontFamily:'Nunito,sans-serif', textAlign:'center', maxWidth:280 }}>
            {progress || 'Processing…'}
          </div>
          <div style={{ fontSize:12, color:'var(--mu)', fontWeight:600 }}>
            Please wait, don't close this tab 🙏
          </div>
        </div>
      </div>
    );
  }

  return (
    <>
      {/* Hidden inputs */}
      <input ref={imgRef} type="file" multiple accept="image/*,.heic,.heif"
        style={{ display:'none' }} onChange={e=>{ handle(e.target.files); e.target.value=''; }}/>
      <input ref={pdfRef} type="file" multiple accept="application/pdf,.pdf"
        style={{ display:'none' }} onChange={e=>{ handle(e.target.files); e.target.value=''; }}/>

      {/* Drop zone */}
      <div
        className={`upzone${drag?' drag':''}`}
        onDragOver={e=>{ e.preventDefault(); setDrag(true); }}
        onDragLeave={()=>setDrag(false)}
        onDrop={e=>{ e.preventDefault(); setDrag(false); handle(e.dataTransfer.files); }}
      >
        <span className="upzone-ico">📋</span>
        <h2>Upload Your Document</h2>
        <p>
          Prescription · Lab Report · Bill · Discharge Summary<br/>
          <strong style={{ color:'var(--violet)' }}>✍️ Handwritten OK</strong>
        </p>

        {/* Two clear buttons */}
        <div style={{ display:'flex', gap:10, marginTop:22, justifyContent:'center', position:'relative', zIndex:1, flexWrap:'wrap' }}>
          <button className="btn btn-fun" onClick={()=>imgRef.current?.click()}
            style={{ minWidth:140 }}>
            📷 Photo / Image
          </button>
          <button className="btn btn-v" onClick={()=>pdfRef.current?.click()}
            style={{ minWidth:140 }}>
            📄 PDF File
          </button>
        </div>

        <div style={{ marginTop:14, fontSize:11, color:'var(--mu)', fontWeight:600, position:'relative', zIndex:1 }}>
          Or drag & drop here · Multiple files OK
        </div>

        <div style={{ display:'flex', flexWrap:'wrap', gap:7, justifyContent:'center', marginTop:12, position:'relative', zIndex:1 }}>
          {['📷 JPG/PNG', '📄 PDF all pages', '🖼️ Multiple images', '✍️ Handwritten'].map(c=>(
            <span key={c} className="chip chip-v" style={{ fontSize:10 }}>{c}</span>
          ))}
        </div>
      </div>
    </>
  );
}

export default function GenericCard({ item, idx }) {
  const q = s=>encodeURIComponent(s||'');
  const links = [
    {n:'Netmeds',   u:`https://www.netmeds.com/catalogsearch/result?q=${q(item.netmeds_q||item.salt)}`,   bg:'rgba(10,150,255,.10)',c:'#0A96FF',b:'rgba(10,150,255,.25)'},
    {n:'PharmEasy', u:`https://pharmeasy.in/search/all?name=${q(item.pharmeasy_q||item.salt)}`,            bg:'rgba(255,140,0,.10)', c:'#FF8C00',b:'rgba(255,140,0,.28)'},
    {n:'1mg',       u:`https://www.1mg.com/search/all?name=${q(item.onemg_q||item.salt)}`,                bg:'rgba(239,68,68,.09)', c:'var(--red)',b:'rgba(239,68,68,.22)'},
    item.jan_aushadhi&&{n:'Jan Aushadhi',u:'https://janaushadhi.gov.in/productlist.aspx',bg:'rgba(20,184,166,.10)',c:'var(--teal)',b:'rgba(20,184,166,.28)'},
  ].filter(Boolean);

  return (
    <div className="gcard au" style={{animationDelay:`${idx*.06}s`}}>
      <div style={{display:'flex',justifyContent:'space-between',alignItems:'flex-start',marginBottom:10}}>
        <div>
          <div style={{fontSize:15,fontWeight:900,fontFamily:'Nunito,sans-serif',color:'var(--tx)'}}>{item.brand}</div>
          <div style={{fontSize:12,color:'var(--teal)',marginTop:3,fontWeight:700}}>Salt: <strong>{item.salt}</strong></div>
          {item.category&&<span className="chip chip-v" style={{fontSize:10,marginTop:6,display:'inline-flex'}}>{item.category}</span>}
        </div>
        {item.savings_pct>0&&(
          <div style={{textAlign:'center',background:'linear-gradient(135deg,#14B8A6,#2DD4BF)',borderRadius:14,padding:'7px 13px',boxShadow:'var(--s-teal)'}}>
            <div style={{fontSize:20,fontWeight:900,color:'#fff',lineHeight:1}}>-{item.savings_pct}%</div>
            <div style={{fontSize:9,color:'rgba(255,255,255,.85)',fontWeight:800}}>SAVINGS</div>
          </div>
        )}
      </div>
      <div className="price-row">
        <div className="pbox brand"><div className="pbox-lbl">Branded MRP</div><div className="pbox-val" style={{color:'var(--red)'}}>{item.branded_price||'N/A'}</div></div>
        <div className="pbox gen">  <div className="pbox-lbl">Generic Price</div><div className="pbox-val" style={{color:'var(--teal)'}}>{item.generic_price||'N/A'}</div></div>
      </div>
      <div style={{marginBottom:4}}>
        <div style={{fontSize:11,color:'var(--mu)',fontWeight:800,marginBottom:7}}>🛒 Buy Online:</div>
        <div className="buy-links">
          {links.map(l=>(
            <a key={l.n} href={l.u} target="_blank" rel="noopener noreferrer" className="buy-btn"
              style={{background:l.bg,color:l.c,border:`1.5px solid ${l.b}`}}>{l.n} ↗</a>
          ))}
        </div>
      </div>
      {item.side_effects?.length>0&&(
        <div style={{fontSize:12,color:'var(--tx2)',background:'var(--surf2)',borderRadius:10,padding:'8px 11px',marginBottom:8,fontWeight:600}}>
          ⚠️ Side effects: {item.side_effects.join(', ')}
        </div>
      )}
      {item.tip&&<div style={{fontSize:12,color:'var(--tx2)',borderLeft:'3px solid var(--violet)',paddingLeft:10,lineHeight:1.6,fontWeight:600}}>💡 {item.tip}</div>}
    </div>
  );
}

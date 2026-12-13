"use client";

import { useMemo, useState } from "react";

type Section = "Overview" | "Orders" | "Products" | "AI Catalog Studio" | "Inventory" | "Returns & RTO" | "Payments" | "Analytics" | "Integrations" | "Settings";
const sections: Section[] = ["Overview", "Orders", "Products", "AI Catalog Studio", "Inventory", "Returns & RTO", "Payments", "Analytics", "Integrations", "Settings"];
type Listing = { title: string; description: string; keywords: string[] };

export default function Home() {
  const [section, setSection] = useState<Section>("Overview");
  const [query, setQuery] = useState("");
  const [productName, setProductName] = useState("");
  const [category, setCategory] = useState("Apparel");
  const [generated, setGenerated] = useState(false);
  const [marketplace, setMarketplace] = useState("Meesho");
  const [listing, setListing] = useState<Listing | null>(null);
  const [generating, setGenerating] = useState(false);
  const [generationError, setGenerationError] = useState("");
  const [products, setProducts] = useState<string[]>(["Cotton Blend Shirt", "Lycra Trouser", "Solesand Bathing Powder"]);
  const filtered = useMemo(() => products.filter(p => p.toLowerCase().includes(query.toLowerCase())), [products, query]);

  async function generateListing() {
    if (!productName.trim() || generating) return;
    setGenerating(true);
    setGenerationError("");
    setGenerated(false);
    setListing(null);
    try {
      const response = await fetch("/api/generate-listing", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ productName: productName.trim(), category, marketplace })
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Listing generation failed. Please try again.");
      setListing(data.listing);
      setGenerated(true);
    } catch (error) {
      setGenerationError(error instanceof Error ? error.message : "Something went wrong.");
    } finally {
      setGenerating(false);
    }
  }

  function addProduct() {
    if (!productName.trim()) return;
    setProducts(current => [productName.trim(), ...current]);
    setProductName("");
    setGenerated(false);
    setSection("Products");
  }

  return <main className="shell">
    <aside className="sidebar">
      <div className="brand"><div className="brandMark">SD</div><div><b>Seller Dost AI</b><small>SELLER COMMAND CENTER</small></div></div>
      <div className="workspace"><span className="dot"/> My Workspace <span className="chevron">⌄</span></div>
      <nav>{sections.map(item => <button key={item} onClick={() => setSection(item)} className={section === item ? "navItem active" : "navItem"}><span className="navIcon">{({Overview:"◫",Orders:"▤",Products:"▦","AI Catalog Studio":"✦",Inventory:"▣","Returns & RTO":"↩",Payments:"₹",Analytics:"▥",Integrations:"⌘",Settings:"⚙"} as Record<string,string>)[item]}</span>{item}{item === "AI Catalog Studio" && <span className="newTag">AI</span>}</button>)}</nav>
      <div className="sidebarBottom"><div className="plan"> <span className="planDot"/> Starter workspace <small>Development preview</small></div><div className="profile"><div className="avatar">S</div><div><b>Store Owner</b><small>Workspace admin</small></div><span className="chevron">•••</span></div></div>
    </aside>
    <section className="main">
      <header className="topbar"><div><span className="crumb">Workspace</span><span className="slash">/</span><b>{section}</b></div><div className="topActions"><span className="status"><i/> Demo data</span><button className="iconButton" aria-label="Notifications">♧</button><div className="avatar small">S</div></div></header>
      <div className="content">
        <div className="welcome"><div><p className="eyebrow">SUNDAY, DECEMBER 13, 2026</p><h1>{section === "Overview" ? "Good morning, Seller 👋" : section}</h1><p className="muted">{section === "Overview" ? "Here’s what’s happening across your seller workspace." : "Manage this area from your Seller Dost AI workspace."}</p></div><button className="primary" onClick={() => setSection("AI Catalog Studio")}>✦ Create with AI</button></div>
        {section === "Overview" && <>
          <div className="notice"><span>✦</span><div><b>Your seller workspace is ready to configure</b><p>Connect marketplace accounts and add live data sources to activate operational metrics. Numbers below are sample placeholders.</p></div><button onClick={() => setSection("Integrations")}>Connect channels →</button></div>
          <div className="stats">
            {[["Total Orders","—","Connect a channel"],["Sales Revenue","—","Live sync required"],["Products",""+products.length,"Saved in this preview"],["Pending Actions","—","Awaiting integrations"]].map(([label,value,foot]) => <div className="stat" key={label}><span>{label}</span><strong>{value}</strong><small>{foot}</small></div>)}
          </div>
          <div className="gridTwo"><div className="panel"><div className="panelHead"><div><h2>Quick actions</h2><p>Common seller workflows</p></div></div><div className="quickGrid">{[["✦","Generate product listing","AI titles, descriptions & keywords","AI Catalog Studio"],["▦","Manage products","Create and organize your catalog","Products"],["⌘","Connect marketplace","Set up your sales channels","Integrations"],["▥","View business analytics","Understand sales and profitability","Analytics"]].map(([icon,title,desc,target])=><button className="quick" key={title} onClick={() => setSection(target as Section)}><span className="quickIcon">{icon}</span><b>{title}</b><small>{desc}</small><em>Open →</em></button>)}</div></div><div className="panel"><div className="panelHead"><div><h2>Channel connections</h2><p>Marketplace status</p></div><button className="textButton" onClick={() => setSection("Integrations")}>Manage</button></div>{["Meesho","Amazon","Flipkart","Shopify","Etsy"].map((name)=><div className="channel" key={name}><span className="channelLogo">{name[0]}</span><b>{name}</b><span className="notConnected">Not connected</span></div>)}</div></div>
        </>}
        {section === "Products" && <div className="panel"><div className="panelHead"><div><h2>Product catalog</h2><p>Preview products saved in this browser session.</p></div><button className="primary" onClick={() => setSection("AI Catalog Studio")}>+ Add product</button></div><input className="search" placeholder="Search products..." value={query} onChange={e => setQuery(e.target.value)}/>{filtered.map((p,i)=><div className="productRow" key={p}><div className="productThumb">{p.slice(0,1).toUpperCase()}</div><div><b>{p}</b><small>Draft · Local preview</small></div><span className="draft">Draft</span><span className="rowMore">•••</span></div>)}</div>}
        {section === "AI Catalog Studio" && <div className="panel studio"><div className="panelHead"><div><h2>AI Catalog Studio</h2><p>Create marketplace-ready listing copy. This preview uses a local template, not a connected AI model.</p></div><span className="aiPill">✦ AI WORKSPACE</span></div><label>Product name</label><input className="field" value={productName} onChange={e => {setProductName(e.target.value);setGenerated(false)}} placeholder="e.g. Men's Cotton Blend Shirt"/><label>Category</label><select className="field" value={category} onChange={e => setCategory(e.target.value)}><option>Apparel</option><option>Beauty & Personal Care</option><option>Home & Kitchen</option><option>Accessories</option></select><label>Marketplace</label><select className="field" value={marketplace} onChange={e => setMarketplace(e.target.value)}><option>Meesho</option><option>Amazon</option><option>Flipkart</option></select><button className="primary" onClick={generateListing} disabled={!productName.trim() || generating}>{generating ? "Generating with Gemini..." : "✦ Generate AI listing"}</button>{generationError && <p className="errorText">{generationError}</p>}{generated && listing && <div className="generated"><b>{listing.title}</b><p>{listing.description}</p><small>Keywords: {listing.keywords.join(", ")}</small><button className="secondary" onClick={addProduct}>Save to products</button></div>}</div>}
        {section !== "Overview" && section !== "Products" && section !== "AI Catalog Studio" && <div className="panel empty"><div className="emptyIcon">◈</div><h2>{section} workspace</h2><p>This module is scaffolded in the product navigation. It needs its backend, marketplace credentials and verified integrations before it can show or change live seller data.</p><button className="secondary" onClick={() => setSection("Integrations")}>Review integrations</button></div>}
        <footer>SELLER DOST AI <span>•</span> DEVELOPMENT PREVIEW <span>•</span> NOT CONNECTED TO LIVE MARKETPLACES</footer>
      </div>
    </section>
  </main>;
}

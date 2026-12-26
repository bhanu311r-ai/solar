import { Building2, Factory, ShoppingBag, Snowflake, TrainFront } from "lucide-react"

const sectors = [
  [Factory,"Industrial and manufacturing","Premier Energies, Apache Pvt. Ltd. and food industries"],
  [ShoppingBag,"Retail and distribution","DMart and Zepto stores"],
  [Snowflake,"Cold storage","Temperature-controlled facilities"],
  [TrainFront,"Institutions and infrastructure","Indian Railway stations and iLabs"],
  [Building2,"Residential and commercial","Apartments and residential rooftops"],
] as const

export function Experience(){
  return <>
    <section id="company" aria-labelledby="company-title" className="wrap blockspace hs-overview">
      <div>
        <small>H S Power Systems</small>
        <h2 id="company-title">Company Overview</h2>
        <p>Established in February 2023, H S Power Systems designs, procures and builds solar power plants for industrial, commercial, institutional and residential customers.</p>
        <p className="mt-4">We install and commission solar systems and provide ongoing operations and maintenance, including annual maintenance contracts.</p>
        <a href="#vendors" className="mt-5 inline-flex font-semibold text-teal-800 underline underline-offset-4">View our I&amp;C authorisations →</a>
      </div>
      <div className="hs-total">
        <strong>12+ <span>MWp</span></strong>
        <span>of solar projects executed</span>
      </div>
    </section>
    <section id="projects" className="hs-experience">
    <div className="wrap blockspace">
      <small>Project experience</small>
      <h2>Solar projects across <em>three states.</em></h2>
      <p>Our installations in Andhra Pradesh, Telangana and Karnataka include ground-mounted systems, RCC and metal rooftops, and solar carports.</p>
      <div className="hs-sectors">
        {sectors.map(([Icon,name,examples])=><div key={name}>
          <Icon size={24} aria-hidden/><h3>{name}</h3><p>{examples}</p>
        </div>)}
      </div>
    </div>
  </section>
  </>
}

export function Associations(){
  return <section id="vendors" className="wrap blockspace hs-associations" aria-label="Vendors and equipment">
    <div>
      <small>Installation and commissioning</small>
      <h2>Authorised I&amp;C vendor for</h2>
      <ul>{["Roofsol Energy Pvt Ltd.","Solar Square Energy Systems Pvt Ltd.","Solar Green Energy Pvt Ltd.","Solarbull Energy LLP.","Maximal Energy Pvt Ltd."].map(name=><li key={name}>{name}</li>)}</ul>
    </div>
    <div>
      <small>Technology and products</small>
      <h2>Equipment associations</h2>
      <dl>
        <dt>Solar modules</dt><dd>Tata, Waaree, Renewsys, Vikram Solar and Premier Energies</dd>
        <dt>Inverters</dt><dd>Sungrow, Solis, Sofar, DEYE and Polycab</dd>
        <dt>Hybrid inverters</dt><dd>Sukam and Luminous</dd>
      </dl>
    </div>
  </section>
}

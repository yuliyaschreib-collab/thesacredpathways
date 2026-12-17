/* Curated date-only Ekadashi dates from Bhakti Marga's published 2026 calendar.
   No fasting or parana times are shown, because those depend on location/tradition.
   Dates after 2026 require verification before adding to this index. */
(() => {
  "use strict";
  const target=document.getElementById("ekadashi-next-two");
  if(!target) return;
  const dates=[
    ["2026-11-20","Devutthana / Guruvayur"],
    ["2026-12-04","Utpanna"],
    ["2026-12-20","Mokshada / Vaikuntha"]
  ];
  const now=new Date();
  const today=[
    now.getFullYear(),
    String(now.getMonth()+1).padStart(2,"0"),
    String(now.getDate()).padStart(2,"0")
  ].join("-");
  const upcoming=dates.filter(([iso])=>iso>=today).slice(0,2);
  target.replaceChildren();
  if(!upcoming.length){
    const note=document.createElement("p");
    note.className="ekadashi-upcoming__pending";
    note.textContent="The published 2026 dates have passed. Please consult the linked calendar for the next observances.";
    target.appendChild(note);
    return;
  }
  for(const [iso,name] of upcoming){
    const row=document.createElement("div");
    row.className="ekadashi-date";
    const date=new Date(iso+"T12:00:00");
    const time=document.createElement("time");
    time.dateTime=iso;
    time.textContent=date.toLocaleDateString("en-US",{month:"long",day:"numeric",year:"numeric"});
    const caption=document.createElement("span");
    caption.textContent=name;
    row.append(time,caption);
    target.appendChild(row);
  }
})();
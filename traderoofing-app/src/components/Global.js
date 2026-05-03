var Global = {
    url: import.meta.env.VITE_API_URL || "http://localhost:3902/tRoofingApp/",
    ws: import.meta.env.VITE_WS_URL || "ws://localhost:3902",
    roof_types:[{label:'Shingles'} , {label:'TPO'} , {label:'PVC'} , {label:'Asphalt granulated'} , {label:'EPDM'} , {label:'Metal'}],
    roof_access:[{label:'Ladder'} , {label:'Indoor access'} , {label:'Lock box'} , {label:'On site contact'}],
    request:[{label:'COI'} , {label:'W9'} ],
    services:[{label:'Maintenance'},{label:'Cleaning'},{label:'Repairs'},{label:'Leak investigation'},{label:'Inspection'}]
}

export default Global;
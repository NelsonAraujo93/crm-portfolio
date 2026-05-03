var Global = {
    url: process.env.REACT_APP_API_URL || "http://localhost:3902/tRoofingApp/",
    ws: process.env.REACT_APP_WS_URL || "ws://localhost:3902",
    roof_types:[{label:'Shingles'} , {label:'TPO'} , {label:'PVC'} , {label:'Asphalt granulated'} , {label:'EPDM'} , {label:'Metal'}],
    roof_access:[{label:'Ladder'} , {label:'Indoor access'} , {label:'Lock box'} , {label:'On site contact'}],
    request:[{label:'COI'} , {label:'W9'} ],
    services:[{label:'Maintenance'},{label:'Cleaning'},{label:'Repairs'},{label:'Leak investigation'},{label:'Inspection'}]
}

export default Global;
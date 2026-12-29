// Data barber dan layanan diambil dari database MySQL melalui API backend.
let SERVICES = [];
let BARBERS = [];
const API_BASE = "/api";

async function apiRequest(path, options = {}) {
    const response = await fetch(`${API_BASE}${path}`, {
        headers: { "Content-Type": "application/json", ...(options.headers || {}) },
        ...options
    });
    const data = await response.json().catch(() => ({}));
    if (!response.ok) throw new Error(data.message || "Permintaan ke server gagal.");
    return data;
}

async function loadCatalog() {
    try {
        const [services, barbers] = await Promise.all([
            apiRequest("/services"),
            apiRequest("/barbers")
        ]);
        SERVICES = services;
        BARBERS = barbers;
        if (document.getElementById("bookingForm")) renderCustomer();
        if (document.getElementById("adminBarbers")) renderAdmin();
    } catch (error) {
        console.error(error);
        alert("Tidak dapat mengambil data barber dan layanan. Pastikan server dan database MySQL sudah berjalan.");
    }
}

const TIMES=["10:00","11:00","12:00","13:00","14:00","15:00","16:00","17:00","18:00","19:00"];

let selectedService = null, selectedBarber = null, selectedTime = null;
let calendarDate = new Date();

const rupiah = n => "Rp" + Number(n).toLocaleString("id-ID");
const getBookings = () => JSON.parse(localStorage.getItem("barberoBookings") || "[]");
const saveBookings = data => localStorage.setItem("barberoBookings", JSON.stringify(data));
const esc = s => String(s).replace(/[&<>"']/g, m => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#039;'}[m]));

function toggleTheme(){
    document.body.classList.toggle("dark-light");
    localStorage.setItem("barberoTheme", document.body.classList.contains("dark-light") ? "dark" : "light");
}
if(localStorage.getItem("barberoTheme")==="dark") document.body.classList.add("dark-light");

function renderCustomer(){
    const serviceList=document.getElementById("serviceList");
    if(!serviceList) return;
    const customerServices = SERVICES.filter(s => s.status === "Active");
    const customerBarbers = BARBERS.filter(b => b.status === "Available");
    serviceList.innerHTML=customerServices.map(s=>`
        <article class="service-card">
            <div class="service-icon">${s.icon}</div><h3>${s.name}</h3><p>${esc(s.description || "")}</p>
            <div class="service-price">${rupiah(s.price)}</div>
            <button class="select-service" onclick="chooseService('${s.id}');document.getElementById('booking').scrollIntoView({behavior:'smooth'})">Choose Service</button>
        </article>`).join("");

    document.getElementById("barberList").innerHTML=customerBarbers.map(b=>`
        <article class="barber-card"><div class="barber-photo" style="background-image:url('${esc(b.photo_url || "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=700&q=80")}')"></div>
        <div class="barber-info"><h3>${b.name}</h3><div class="barber-meta"><span>★ ${b.rating}</span><span>${Number(b.experience_years)} Years experience</span></div>
        <button class="barber-select" onclick="chooseBarber('${b.id}');document.getElementById('booking').scrollIntoView({behavior:'smooth'})">Choose Barber</button></div></article>`).join("");

    document.getElementById("serviceChoices").innerHTML=customerServices.map(s=>`
        <div class="choice ${selectedService && String(selectedService.id)===String(s.id)?'selected':''}" onclick="chooseService('${s.id}')"><strong>${s.name}</strong><small>${rupiah(s.price)}</small></div>`).join("");
    document.getElementById("barberChoices").innerHTML=customerBarbers.map(b=>`
        <div class="choice ${selectedBarber && String(selectedBarber.id)===String(b.id)?'selected':''}" onclick="chooseBarber('${b.id}')"><strong>${b.name}</strong><small>★ ${b.rating} · ${Number(b.experience_years)} Years</small></div>`).join("");

    const dateInput=document.getElementById("bookingDate");
    if(dateInput){
        const today=new Date().toISOString().split("T")[0];
        dateInput.min=today;
        if(!dateInput.value) dateInput.value=today;
        renderTimes();
    }
    updateSummary();
}

function chooseService(id){selectedService=SERVICES.find(s=>String(s.id)===String(id)) || null;renderCustomer()}
function chooseBarber(id){selectedBarber=BARBERS.find(b=>String(b.id)===String(id)) || null;renderCustomer()}
function renderTimes(){
    const box=document.getElementById("timeChoices"); if(!box) return;
    const date=document.getElementById("bookingDate").value;
    const bookings=getBookings();
    box.innerHTML=TIMES.map(t=>{
        const booked=bookings.some(b=>b.date===date&&b.time===t&&b.status!=="Cancelled");
        return `<button type="button" class="time-btn ${selectedTime===t?'selected':''} ${booked?'booked':''}" ${booked?'disabled':''} onclick="chooseTime('${t}')">${t}</button>`;
    }).join("");
}
function chooseTime(t){selectedTime=t;renderTimes();updateSummary()}
function updateSummary(){
    const date=document.getElementById("bookingDate")?.value;
    document.getElementById("summaryService") && (document.getElementById("summaryService").textContent=selectedService?.name||"-");
    document.getElementById("summaryBarber") && (document.getElementById("summaryBarber").textContent=selectedBarber?.name||"-");
    document.getElementById("summaryDate") && (document.getElementById("summaryDate").textContent=date?new Date(date+"T00:00:00").toLocaleDateString("id-ID",{day:"2-digit",month:"short",year:"numeric"}):"-");
    document.getElementById("summaryTime") && (document.getElementById("summaryTime").textContent=selectedTime||"-");
    document.getElementById("summaryPrice") && (document.getElementById("summaryPrice").textContent=rupiah(selectedService?.price||0));
}
function generateId(){return "BRB-"+Math.floor(10000+Math.random()*90000)}
function submitBooking(e){
    e.preventDefault();
    const name=document.getElementById("customerName").value.trim(), phone=document.getElementById("customerPhone").value.trim(), date=document.getElementById("bookingDate").value;
    if(!selectedService||!selectedBarber||!selectedTime){alert("Silakan pilih layanan, barber, tanggal, dan jam terlebih dahulu.");return}
    const bookings=getBookings();
    if(bookings.some(b=>b.date===date&&b.time===selectedTime&&b.status!=="Cancelled")){alert("Jam tersebut baru saja dipesan. Silakan pilih jam lain.");renderTimes();return}
    const booking={id:generateId(),name,phone,service:selectedService.name,serviceId:selectedService.id,price:selectedService.price,barber:selectedBarber.name,barberId:selectedBarber.id,date,time:selectedTime,status:"Pending",createdAt:new Date().toISOString()};
    bookings.push(booking);saveBookings(bookings);
    document.getElementById("newBookingId").textContent=booking.id;
    document.getElementById("confirmationDetails").innerHTML=`${esc(booking.service)} · ${esc(booking.barber)}<br>${new Date(date+"T00:00:00").toLocaleDateString("id-ID",{day:"2-digit",month:"long",year:"numeric"})} · ${booking.time}<br>${esc(name)} · ${esc(phone)}`;
    document.getElementById("successModal").classList.add("show");
    e.target.reset(); selectedTime=null; renderCustomer();
}
function closeModal(){document.getElementById("successModal").classList.remove("show")}
function checkBooking(){
    const id=document.getElementById("checkId").value.trim().toUpperCase();
    const b=getBookings().find(x=>x.id===id), box=document.getElementById("statusResult");
    if(!b){box.innerHTML=`<div class="result-card"><strong>Booking tidak ditemukan.</strong>Periksa kembali Booking ID kamu.</div>`;return}
    box.innerHTML=`<div class="result-card"><strong>${esc(b.id)} — ${esc(b.status)}</strong>${esc(b.name)} · ${esc(b.service)} · ${esc(b.barber)}<br>${new Date(b.date+"T00:00:00").toLocaleDateString("id-ID",{day:"2-digit",month:"long",year:"numeric"})} · ${esc(b.time)}</div>`;
}

function renderAdmin(){
    const bookings=getBookings(), today=new Date().toISOString().split("T")[0];
    const confirmed=bookings.filter(b=>["Confirmed","Completed"].includes(b.status)).reduce((a,b)=>a+b.price,0);
    document.getElementById("totalBookings").textContent=bookings.length;
    document.getElementById("todayBookings").textContent=bookings.filter(b=>b.date===today).length;
    document.getElementById("totalRevenue").textContent=rupiah(confirmed);
    document.getElementById("pendingBookings").textContent=bookings.filter(b=>b.status==="Pending").length;

    const table=document.getElementById("bookingTable");
    table.innerHTML=bookings.length?bookings.slice().sort((a,b)=>(a.date+a.time).localeCompare(b.date+b.time)).map(b=>`
        <tr><td><strong>${esc(b.id)}</strong></td><td>${esc(b.name)}<br><small>${esc(b.phone)}</small></td><td>${esc(b.service)}</td><td>${esc(b.barber)}</td>
        <td>${esc(b.date)}<br>${esc(b.time)}</td><td><span class="status-badge ${b.status.toLowerCase()}">${esc(b.status)}</span></td>
        <td><div class="action-row">${b.status==="Pending"?`<button class="mini-btn" onclick="updateBooking('${b.id}','Confirmed')">Confirm</button>`:""}${b.status==="Confirmed"?`<button class="mini-btn" onclick="updateBooking('${b.id}','Completed')">Done</button>`:""}${!["Completed","Cancelled"].includes(b.status)?`<button class="mini-btn" onclick="updateBooking('${b.id}','Cancelled')">Cancel</button>`:""}</div></td></tr>`).join("")
        :`<tr><td colspan="7" style="text-align:center;padding:40px;color:#999">Belum ada booking.</td></tr>`;

    const barberBox = document.getElementById("adminBarbers");
    const serviceBox = document.getElementById("adminServices");
    if (barberBox) barberBox.innerHTML = BARBERS.map(b => `
        <div class="admin-item">
            <div class="admin-item-head"><h3>${esc(b.name)}</h3><span>★ ${esc(b.rating)}</span></div>
            <p>${Number(b.experience_years)} tahun pengalaman · ${esc(b.status)}</p>
            <div class="crud-actions">
                <button class="mini-btn" onclick="openBarberForm(${b.id})">Edit</button>
                <button class="mini-btn danger" onclick="deleteBarber(${b.id})">Hapus</button>
            </div>
        </div>`).join("") || '<p class="empty-state">Belum ada data barber.</p>';
    if (serviceBox) serviceBox.innerHTML = SERVICES.map(s => `
        <div class="admin-item">
            <div class="admin-item-head"><h3>${esc(s.name)}</h3><strong>${rupiah(s.price)}</strong></div>
            <p>${esc(s.description || "-")}</p>
            <div class="crud-actions">
                <button class="mini-btn" onclick="openServiceForm(${s.id})">Edit</button>
                <button class="mini-btn danger" onclick="deleteService(${s.id})">Hapus</button>
            </div>
        </div>`).join("") || '<p class="empty-state">Belum ada data layanan.</p>';
    renderCalendar();renderAnalytics(bookings);
}
// ================= BARBER CRUD =================
function openBarberForm(id = null) {
    const barber = id ? BARBERS.find(item => Number(item.id) === Number(id)) : null;
    document.getElementById("crudType").value = "barber";
    document.getElementById("crudId").value = barber?.id || "";
    document.getElementById("crudTitle").textContent = barber ? "Edit Barber" : "Tambah Barber";
    document.getElementById("barberFields").hidden = false;
    document.getElementById("serviceFields").hidden = true;
    document.querySelectorAll("#barberFields input, #barberFields select").forEach(el => el.disabled = false);
    document.querySelectorAll("#serviceFields input, #serviceFields select, #serviceFields textarea").forEach(el => el.disabled = true);
    document.getElementById("barberName").value = barber?.name || "";
    document.getElementById("barberRating").value = barber?.rating || "5.0";
    document.getElementById("barberExperience").value = barber?.experience_years ?? 1;
    document.getElementById("barberPhoto").value = barber?.photo_url || "";
    document.getElementById("barberStatus").value = barber?.status || "Available";
    document.getElementById("crudModal").classList.add("show");
}

async function deleteBarber(id) {
    if (!confirm("Yakin ingin menghapus data barber ini?")) return;
    try { await apiRequest(`/barbers/${id}`, { method: "DELETE" }); await loadCatalog(); }
    catch (error) { alert(error.message); }
}

// ================= SERVICE CRUD =================
function openServiceForm(id = null) {
    const service = id ? SERVICES.find(item => Number(item.id) === Number(id)) : null;
    document.getElementById("crudType").value = "service";
    document.getElementById("crudId").value = service?.id || "";
    document.getElementById("crudTitle").textContent = service ? "Edit Service" : "Tambah Service";
    document.getElementById("barberFields").hidden = true;
    document.getElementById("serviceFields").hidden = false;
    document.querySelectorAll("#barberFields input, #barberFields select").forEach(el => el.disabled = true);
    document.querySelectorAll("#serviceFields input, #serviceFields select, #serviceFields textarea").forEach(el => el.disabled = false);
    document.getElementById("serviceName").value = service?.name || "";
    document.getElementById("servicePrice").value = service?.price ?? "";
    document.getElementById("serviceIcon").value = service?.icon || "✂";
    document.getElementById("serviceDescription").value = service?.description || "";
    document.getElementById("serviceStatus").value = service?.status || "Active";
    document.getElementById("crudModal").classList.add("show");
}

async function deleteService(id) {
    if (!confirm("Yakin ingin menghapus layanan ini?")) return;
    try { await apiRequest(`/services/${id}`, { method: "DELETE" }); await loadCatalog(); }
    catch (error) { alert(error.message); }
}

function closeCrudModal() { document.getElementById("crudModal").classList.remove("show"); }

async function submitCrudForm(event) {
    event.preventDefault();
    const type = document.getElementById("crudType").value;
    const id = document.getElementById("crudId").value;
    const isEdit = Boolean(id);
    let payload, endpoint;
    if (type === "barber") {
        payload = {
            name: document.getElementById("barberName").value.trim(),
            rating: Number(document.getElementById("barberRating").value),
            experience_years: Number(document.getElementById("barberExperience").value),
            photo_url: document.getElementById("barberPhoto").value.trim(),
            status: document.getElementById("barberStatus").value
        };
        endpoint = "/barbers";
    } else {
        payload = {
            name: document.getElementById("serviceName").value.trim(),
            price: Number(document.getElementById("servicePrice").value),
            icon: document.getElementById("serviceIcon").value.trim() || "✂",
            description: document.getElementById("serviceDescription").value.trim(),
            status: document.getElementById("serviceStatus").value
        };
        endpoint = "/services";
    }
    try {
        await apiRequest(isEdit ? `${endpoint}/${id}` : endpoint, {
            method: isEdit ? "PUT" : "POST", body: JSON.stringify(payload)
        });
        closeCrudModal();
        await loadCatalog();
        alert(isEdit ? "Data berhasil diperbarui." : "Data berhasil ditambahkan.");
    } catch (error) { alert(error.message); }
}

function updateBooking(id,status){
    const bookings=getBookings(), b=bookings.find(x=>x.id===id); if(!b)return;
    b.status=status;saveBookings(bookings);renderAdmin();
}
function renderCalendar(){
    const y=calendarDate.getFullYear(),m=calendarDate.getMonth();
    document.getElementById("calendarTitle").textContent=new Date(y,m,1).toLocaleDateString("en-US",{month:"long",year:"numeric"});
    const first=new Date(y,m,1).getDay(), days=new Date(y,m+1,0).getDate(), bookings=getBookings();
    const names=["SUN","MON","TUE","WED","THU","FRI","SAT"];
    let html=names.map(n=>`<div class="calendar-day head">${n}</div>`).join("");
    for(let i=0;i<first;i++) html+=`<div class="calendar-day"></div>`;
    for(let d=1;d<=days;d++){
        const date=`${y}-${String(m+1).padStart(2,"0")}-${String(d).padStart(2,"0")}`, events=bookings.filter(b=>b.date===date&&b.status!=="Cancelled");
        const today=new Date().toISOString().split("T")[0];
        html+=`<div class="calendar-day ${date===today?'today':''}"><div class="date">${d}</div>${events.slice(0,3).map(e=>`<div class="calendar-event">${e.time} · ${esc(e.name)}</div>`).join("")}</div>`;
    }
    document.getElementById("calendarGrid").innerHTML=html;
}
function changeMonth(n){calendarDate.setMonth(calendarDate.getMonth()+n);renderCalendar()}
function renderAnalytics(bookings){
    const serviceCounts=SERVICES.map(s=>({name:s.name,count:bookings.filter(b=>b.serviceId===s.id).length})).sort((a,b)=>b.count-a.count);
    const barberCounts=BARBERS.map(b=>({name:b.name,count:bookings.filter(x=>x.barberId===b.id).length})).sort((a,b)=>b.count-a.count);
    const max=Math.max(1,...serviceCounts.map(x=>x.count),...barberCounts.map(x=>x.count));
    document.getElementById("serviceAnalytics").innerHTML=serviceCounts.map(x=>`<div class="bar-row"><div class="bar-label"><span>${x.name}</span><strong>${x.count}</strong></div><div class="bar-track"><div class="bar-fill" style="width:${x.count/max*100}%"></div></div></div>`).join("");
    document.getElementById("barberAnalytics").innerHTML=barberCounts.map(x=>`<div class="bar-row"><div class="bar-label"><span>${x.name}</span><strong>${x.count}</strong></div><div class="bar-track"><div class="bar-fill" style="width:${x.count/max*100}%"></div></div></div>`).join("");
}

document.addEventListener("DOMContentLoaded",()=>{
    if(document.getElementById("bookingForm")){
        loadCatalog();
        document.getElementById("bookingDate").addEventListener("change",()=>{selectedTime=null;renderTimes();updateSummary()});
        document.getElementById("bookingForm").addEventListener("submit",submitBooking);
    }
});

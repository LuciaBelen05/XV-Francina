"use strict";
const $=id=>document.getElementById(id);
const stars=$("stars");
for(let i=0;i<100;i++){
  const star=document.createElement("i");
  const size=i%17===0?3:1.5;
  star.style.cssText=`left:${(i*37.73)%100}%;top:${(i*19.37)%100}%;width:${size}px;height:${size}px;animation-delay:-${(i%11)*.38}s`;
  stars.append(star);
}
const music=$("music");
if(EVENT.musicFile){
  music.src=EVENT.musicFile;
  $("music-button").hidden=false;
  $("music-button").onclick=()=>music.paused?music.play().catch(()=>{}):music.pause();
  music.addEventListener("play",()=>{$("music-button").setAttribute("aria-pressed","true");$("music-button").setAttribute("aria-label","Pausar música");});
  music.addEventListener("pause",()=>{$("music-button").setAttribute("aria-pressed","false");$("music-button").setAttribute("aria-label","Reproducir música");});
}
let opened=false;
function animateStars(onComplete) {

    const origins = Array.from(
        document.querySelectorAll("#stars i")
    ).map(star => {
        const rect = star.getBoundingClientRect();

        return {
            x: rect.left,
            y: rect.top
        };
    });

    // Mostrar la invitación y trabajar sobre su portada
    onComplete();

    const hero = document.querySelector(".animated-hero");
    const copy = document.getElementById("hero-copy");

    const canvas = document.createElement("canvas");
    canvas.id = "star-transition";

    hero.prepend(canvas);

    const ctx = canvas.getContext("2d");

    const w = hero.clientWidth;
    const h = hero.clientHeight;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);

    canvas.width = w * dpr;
    canvas.height = h * dpr;

    ctx.scale(dpr, dpr);

    const textCanvas = document.createElement("canvas");

    textCanvas.width = w;
    textCanvas.height = h;

    const textCtx = textCanvas.getContext("2d");

    textCtx.fillStyle = "#FFFFFF";
    textCtx.textAlign = "center";
    textCtx.textBaseline = "middle";

    // Texto MIS
    textCtx.font =
        `bold ${Math.min(w * 0.12, 65)}px Georgia`;

    textCtx.fillText("MIS", w / 2, h * 0.34);

    // Número 15
    textCtx.font =
        `bold ${Math.min(w * 0.40, 210)}px Georgia`;

    textCtx.fillText("15", w / 2, h * 0.53);

    const pixels = textCtx.getImageData(
        0, 0, w, h
    ).data;

    const particles = [];

    for (let y = 0; y < h; y += 6) {
        for (let x = 0; x < w; x += 6) {

            const index = (y * w + x) * 4;

            if (pixels[index + 3] > 128) {

                const origin = origins.length
                    ? origins[particles.length % origins.length]
                    : {
                        x: Math.random() * w,
                        y: Math.random() * h
                    };

                particles.push({
                    x: origin.x,
                    y: origin.y,
                    burstX: Math.random() * w,
                    burstY: Math.random() * h,
                    targetX: x,
                    targetY: y,
                    size: Math.random() * 1.3 + 0.6,
                    phase: Math.random() * Math.PI * 2
                });
            }
        }
    }

    const start = performance.now();

    const clamp = n => Math.max(0, Math.min(n, 1));

    const smooth = n => 1 - Math.pow(1 - clamp(n), 3);

    const reducedMotion = window.matchMedia(
        "(prefers-reduced-motion: reduce)"
    ).matches;

    function render(now) {

        const time = reducedMotion
            ? 8
            : (now - start) / 1000;

        ctx.clearRect(0, 0, w, h);

        // Explosión inicial
        const burst = clamp(time / 0.8);

        // Formación de "15 años"
        const formation = smooth((time - 0.8) / 1.3);

        // Reducción y desplazamiento hacia arriba
        const shrink = smooth((time - 2.3) / 0.8);

        const scale = 1 - shrink * 0.48;

        particles.forEach(p => {

            let x = p.x + (p.burstX - p.x) * burst;
            let y = p.y + (p.burstY - p.y) * burst;

            const finalX =
                w / 2 + (p.targetX - w / 2) * scale;

            const finalY =
                h * 0.51 +
                (p.targetY - h * 0.51) * scale -
                h * 0.27 * shrink;

            x += (finalX - x) * formation;
            y += (finalY - y) * formation;

            const glow =
                0.65 +
                Math.sin(time * 3 + p.phase) * 0.3;

            ctx.beginPath();

            ctx.arc(
                x,
                y,
                p.size * (1 - shrink * 0.25),
                0,
                Math.PI * 2
            );

            ctx.shadowBlur = 0;
            ctx.shadowColor = "#E5C484";

            ctx.fillStyle =
                `rgba(255, 218, 145, ${glow})`;

            ctx.fill();
        });

        // Comienza a escribirse Fran
        if (time >= 2.9) {
            copy.classList.add("show-name");
        }

        // Aparecen la fecha y la frase
        if (time >= 3.8) {
            copy.classList.add("show-phrase");
        }

        if (reducedMotion) {
            copy.querySelector(".animated-name")
                .style.clipPath = "none";

            copy.querySelectorAll(
                ".animated-date, .animated-phrase, .animated-scroll"
            ).forEach(element => {
                element.style.opacity = "1";
                element.style.animation = "none";
            });

            return;
        }

        if (time < 5.5) {
            requestAnimationFrame(render);
        }
    }

    requestAnimationFrame(render);
}
function openInvitation(){
  if(opened)return;
  opened=true;
  $("open-card").classList.add("opening");
  if (EVENT.musicFile) {
    music.volume = 0;

    music.play().then(() => {
        const volumenMaximo = 0.5;
        const duracion = 4000;
        const inicio = performance.now();

        function aumentarVolumen(ahora) {
            const progreso = Math.min(
                (ahora - inicio) / duracion, 1
            );

            music.volume = progreso * volumenMaximo;

            if (progreso < 1) {
                requestAnimationFrame(aumentarVolumen);
            }
        }

        requestAnimationFrame(aumentarVolumen);
    }).catch(console.error);
} 

setTimeout(() => {

    animateStars(() => {

        $("cover").hidden = true;
        $("invitation").hidden = false;

        $("invitation").classList.add("reveal");

        window.scrollTo(0, 0);
    });

          }, 700);
}
$("open-card").addEventListener("click",openInvitation);
$("open-label").addEventListener("click",openInvitation);
const deadline=new Date(EVENT.date+"T"+(EVENT.time||"00:00")+":00-03:00");
function updateCountdown(){
  let remaining=Math.max(0,Math.floor((deadline-Date.now())/1000));
  const values={days:Math.floor(remaining/86400),hours:Math.floor(remaining%86400/3600),minutes:Math.floor(remaining%3600/60),seconds:remaining%60};
  Object.entries(values).forEach(([id,n])=>$(id).textContent=String(n).padStart(2,"0"));
}
updateCountdown();setInterval(updateCountdown,1000);
if(EVENT.time)$("event-time").textContent=EVENT.time+" hs";
if(EVENT.address)$("address").textContent=EVENT.address;
if(EVENT.mapsUrl){$("map-link").href=EVENT.mapsUrl;$("map-link").hidden=false;}
const nextDay=new Date(EVENT.date+"T00:00:00Z");nextDay.setUTCDate(nextDay.getUTCDate()+1);
const fmtDay=s=>s.replaceAll("-","");
const allDay=fmtDay(EVENT.date)+"/"+fmtDay(nextDay.toISOString().slice(0,10));
const fmtStamp=d=>d.toISOString().replaceAll("-","").replaceAll(":","").replace(".000","");
const dates=EVENT.time?fmtStamp(deadline)+"/"+fmtStamp(new Date(deadline.getTime()+4*3600000)):allDay;
$("calendar-link").href="https://calendar.google.com/calendar/render?"+new URLSearchParams({action:"TEMPLATE",text:"Mis XV de Fran",dates,location:EVENT.place+(EVENT.address?", "+EVENT.address:"")});
$("rsvp-form").addEventListener("submit", event => {

    if (!EVENT.rsvpUrl) {
        event.preventDefault();
        return;
    }

    const form = event.target;

    form.action = EVENT.rsvpUrl;
    form.method = "POST";
    form.target = "_blank";
    form.rel = "noopener";

    $("response").textContent =
        "Consultá el resultado en la nueva pestaña.";

});
const attendanceOptions = document.querySelectorAll(
    'input[name="attendance"]'
);
attendanceOptions.forEach(option => {
    option.addEventListener("change", () => {
        const attends = option.value === "Sí";
        $("attendance-details").hidden = !attends;
        $("menu").disabled = !attends;
    });
});
$("copy-alias").addEventListener("click", async () => {

    const alias = $("gift-alias").textContent.trim();

    try {
        await navigator.clipboard.writeText(alias);

        $("copy-alias").textContent = "✓ Alias copiado";

        setTimeout(() => {
            $("copy-alias").textContent = "Copiar alias";
        }, 2500);

    } catch (error) {
        $("copy-alias").textContent = "Copiá el alias manualmente";
    }

});

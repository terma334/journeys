
// ========================================
// GALERIE, LIGHTBOX, SLIDESHOW UND ZOOM
// ========================================


// ========================================
// GALERIE-DATEN
// ========================================

const bilder = [];


// ========================================
// GALERIE-FUNKTIONEN
// ========================================

function galerieErstellen(id, ordner, anzahl, texte = []) {

    const galerie = document.getElementById(id);
    if (!galerie) return;

    for (let index = 0; index < anzahl; index++) {

        const datei = `${ordner}/${index + 1}.jpg`;
        const text = texte[index] || "";

        bilder.push({
            typ: "bild",
            datei: datei,
            text: text
        });

        const bildIndex = bilder.length - 1;

        const figure = document.createElement("figure");
        const img = document.createElement("img");

        img.src = datei;
        img.loading = "lazy";
        img.onclick = () => openLightbox(bildIndex);

        figure.appendChild(img);

        if (text !== "") {

            const caption = document.createElement("figcaption");
            caption.textContent = text;

            figure.appendChild(caption);
        }

        galerie.appendChild(figure);
    }
}


function videoGalerieErstellen(id, ordner, anzahl, texte = []) {

    const galerie = document.getElementById(id);
    if (!galerie) return;

    for (let index = 0; index < anzahl; index++) {

        const datei = `${ordner}/${index + 1}.mp4`;
        const text = texte[index] || "";

        bilder.push({
            typ: "video",
            datei: datei,
            text: text
        });

        const bildIndex = bilder.length - 1;

        const figure = document.createElement("figure");
        const container = document.createElement("div");

        container.className = "videoVorschau";

        const video = document.createElement("video");

        video.src = datei;
        video.preload = "metadata";
        video.muted = true;

        container.onclick = () => openLightbox(bildIndex);

        const play = document.createElement("div");

        play.className = "playButton";
        play.innerHTML = "▶";

        container.appendChild(video);
        container.appendChild(play);

        figure.appendChild(container);

        if (text !== "") {

            const caption = document.createElement("figcaption");
            caption.textContent = text;

            figure.appendChild(caption);
        }

        galerie.appendChild(figure);
    }
}


function tagesTrenner(titel, untertitel, sterne = "", bild = "") {

    bilder.push({

        typ: "trenner",
        titel: titel,
        text: untertitel,
        sterne: sterne,
        datei: bild

    });
}


// ========================================
// LIGHTBOX UND ZOOM
// ========================================

let aktuellesBild = 0;

let zoomStufe = 1;
let zoomX = 0;
let zoomY = 0;

const zoomStufen = [1, 2, 4];

let lightboxElement;
let grossesBildElement;
let grossesVideoElement;
let beschreibungElement;
let videoOverlayElement;
let zoomStatusElement;

let lightboxSteuerungInitialisiert = false;


// ========================================
// ELEMENTE INITIALISIEREN
// ========================================

function lightboxElementeInitialisieren() {

    lightboxElement = document.getElementById("lightbox");
    grossesBildElement = document.getElementById("grossesBild");
    grossesVideoElement = document.getElementById("grossesVideo");
    beschreibungElement = document.getElementById("bildBeschreibung");
    videoOverlayElement = document.getElementById("videoOverlay");

    if (
        !lightboxElement ||
        !grossesBildElement ||
        !grossesVideoElement ||
        !beschreibungElement ||
        !videoOverlayElement
    ) {
        return false;
    }

    if (!zoomStatusElement) {

        zoomStatusElement = document.createElement("div");
        zoomStatusElement.id = "zoomStatus";
        zoomStatusElement.setAttribute("aria-live", "polite");

        lightboxElement.appendChild(zoomStatusElement);
    }

    if (!lightboxSteuerungInitialisiert) {

        lightboxSteuerungInitialisieren();

        lightboxSteuerungInitialisiert = true;
    }

    return true;
}


// ========================================
// ZOOM ZURÜCKSETZEN
// ========================================

function zoomZuruecksetzen() {

    zoomStufe = 1;
    zoomX = 0;
    zoomY = 0;

    if (grossesBildElement) {
        grossesBildElement.style.transform = "";
    }

    zoomStatusAktualisieren();
}


// ========================================
// ZOOMSTATUS
// ========================================

function zoomStatusAktualisieren() {

    if (!zoomStatusElement) return;

    if (zoomStufe === 1) {

        zoomStatusElement.textContent =
            "Gesamtansicht · OK: Zoom";

    } else {

        zoomStatusElement.textContent =
            zoomStufe.toFixed(1) +
            "× Zoom · Pfeile: Ausschnitt verschieben · OK: Zoom ändern";
    }

    zoomStatusElement.style.display = "block";
}


// ========================================
// ZOOMGRENZEN BERECHNEN
// ========================================

function zoomGrenzenBerechnen() {

    if (!grossesBildElement || zoomStufe === 1) return;

    const bildBreite = grossesBildElement.clientWidth;
    const bildHoehe = grossesBildElement.clientHeight;

    const sichtBreite = lightboxElement.clientWidth;
    const sichtHoehe = lightboxElement.clientHeight;

    const maxX = Math.max(
        0,
        (bildBreite * zoomStufe - sichtBreite) / 2
    );

    const maxY = Math.max(
        0,
        (bildHoehe * zoomStufe - sichtHoehe) / 2
    );

    zoomX = Math.max(-maxX, Math.min(maxX, zoomX));
    zoomY = Math.max(-maxY, Math.min(maxY, zoomY));
}


// ========================================
// ZOOM ANWENDEN
// ========================================

function zoomAnwenden() {

    if (!grossesBildElement) return;

    zoomGrenzenBerechnen();

    if (zoomStufe === 1) {

        grossesBildElement.style.transform = "";

    } else {

        grossesBildElement.style.transform =
            "translate(" + zoomX + "px, " + zoomY +
            "px) scale(" + zoomStufe + ")";
    }

    zoomStatusAktualisieren();
}


// ========================================
// ZOOMSTUFE WECHSELN
// ========================================

function zoomWechseln() {

    if (zoomStufe < 1.5) {

        zoomStufe = 2;

    } else if (zoomStufe < 3) {

        zoomStufe = 4;

    } else {

        zoomStufe = 1;
    }

    if (zoomStufe === 1) {

        zoomX = 0;
        zoomY = 0;
    }

    zoomAnwenden();
}


// ========================================
// BILDAUSSCHNITT VERSCHIEBEN
// ========================================

function bildAusschnittVerschieben(richtung) {

    if (zoomStufe === 1) return;

    const schritt = 60;

    if (richtung === "links") zoomX += schritt;
    if (richtung === "rechts") zoomX -= schritt;
    if (richtung === "oben") zoomY += schritt;
    if (richtung === "unten") zoomY -= schritt;

    zoomAnwenden();
}


// ========================================
// LIGHTBOX ÖFFNEN
// ========================================

function openLightbox(index) {

    if (!lightboxElementeInitialisieren()) return;

    if (index < 0 || index >= bilder.length) return;

    aktuellesBild = index;

    const eintrag = bilder[index];

    // Gesten zurücksetzen

    aktiveFinger.clear();
    pinchVerwendet = false;
    gesteTyp = null;
    gesteBewegt = false;

    zoomZuruecksetzen();

    grossesBildElement.style.display = "none";
    grossesVideoElement.style.display = "none";
    videoOverlayElement.style.display = "none";

    grossesVideoElement.pause();
    grossesVideoElement.removeAttribute("src");
    grossesVideoElement.load();

    beschreibungElement.style.cursor = "";
    beschreibungElement.style.touchAction = "";
    beschreibungElement.style.pointerEvents = "";

    // TAGES-TRENNER

    if (eintrag.typ === "trenner") {

        beschreibungElement.innerHTML =

            '<div class="tagesTrenner">' +

                '<div class="tagesTrennerTextBox">' +

                    '<div class="tagesTrennerTitel">' +
                        eintrag.titel +
                    '</div>' +

                    '<div class="tagesTrennerText">' +
                        eintrag.text +
                    '</div>' +

                    (eintrag.sterne
                        ? '<div class="tagesTrennerSterne">' +
                            eintrag.sterne +
                          '</div>'
                        : '') +

                '</div>' +

                (eintrag.datei
                    ? '<div class="tagesTrennerKartenBereich">' +
                        '<img class="tagesTrennerKarte" src="' +
                            eintrag.datei +
                            '" alt="' + eintrag.titel + '">' +
                      '</div>'
                    : '') +

            '</div>';

        beschreibungElement.style.pointerEvents = "auto";
        beschreibungElement.style.cursor = "grab";
        beschreibungElement.style.touchAction = "none";

        const trenner = beschreibungElement.querySelector(".tagesTrenner");

        if (trenner) {
            trenner.style.cursor = "grab";
            trenner.style.touchAction = "none";
        }
    }

    // VIDEO

    else if (eintrag.typ === "video") {

        beschreibungElement.textContent = eintrag.text || "";

        grossesVideoElement.src = eintrag.datei;
        grossesVideoElement.style.display = "block";
        grossesVideoElement.load();

        videoOverlayElement.style.display = "flex";
    }

    // NORMALES BILD

    else {

        beschreibungElement.textContent = eintrag.text || "";

        grossesBildElement.src = eintrag.datei;
        grossesBildElement.style.display = "block";
    }

    lightboxElement.style.display = "flex";

    zoomStatusAktualisieren();
}


// ========================================
// LIGHTBOX SCHLIESSEN
// ========================================

function closeLightbox() {

    if (!lightboxElementeInitialisieren()) return;

    aktiveFinger.clear();
    pinchVerwendet = false;
    gesteTyp = null;

    grossesVideoElement.pause();
    grossesVideoElement.removeAttribute("src");
    grossesVideoElement.load();

    lightboxElement.style.display = "none";
    videoOverlayElement.style.display = "none";

    beschreibungElement.style.cursor = "";
    beschreibungElement.style.touchAction = "";
    beschreibungElement.style.pointerEvents = "";

    zoomZuruecksetzen();
}


// ========================================
// VOR UND ZURÜCK
// ========================================

function nextImage() {

    if (aktuellesBild >= bilder.length - 1) {

        closeLightbox();
        return;
    }

    openLightbox(aktuellesBild + 1);
}


function prevImage() {

    if (aktuellesBild <= 0) return;

    openLightbox(aktuellesBild - 1);
}


// ========================================
// TASTATUR UND FERNBEDIENUNG
// ========================================

document.addEventListener("keydown", function(e) {

    if (!lightboxElement) {
        lightboxElement = document.getElementById("lightbox");
    }

    if (
        !lightboxElement ||
        lightboxElement.style.display !== "flex"
    ) {
        return;
    }

    const taste = e.key;

    if (taste === "Enter" || taste === " ") {

        if (bilder[aktuellesBild]?.typ === "bild") {

            e.preventDefault();
            zoomWechseln();
        }

        return;
    }

    if (taste === "Escape" || taste === "Backspace") {

        e.preventDefault();
        closeLightbox();

        return;
    }

    if (zoomStufe > 1) {

        if (taste === "ArrowLeft") {
            e.preventDefault();
            bildAusschnittVerschieben("links");
        }

        if (taste === "ArrowRight") {
            e.preventDefault();
            bildAusschnittVerschieben("rechts");
        }

        if (taste === "ArrowUp") {
            e.preventDefault();
            bildAusschnittVerschieben("oben");
        }

        if (taste === "ArrowDown") {
            e.preventDefault();
            bildAusschnittVerschieben("unten");
        }

        return;
    }

    if (taste === "ArrowRight") {
        e.preventDefault();
        nextImage();
    }

    if (taste === "ArrowLeft") {
        e.preventDefault();
        prevImage();
    }

});


// ========================================
// VIDEO STARTEN
// ========================================

function videoStarten() {

    const video = document.getElementById("grossesVideo");

    if (!video) return;

    video.play();

    const overlay = document.getElementById("videoOverlay");

    if (overlay) {
        overlay.style.display = "none";
    }
}


// ========================================
// MENÜ
// ========================================

function toggleMenu() {

    const nav = document.getElementById("nav");

    if (nav) {
        nav.classList.toggle("offen");
    }
}


// ========================================
// GESTENSTEUERUNG
// ========================================

const aktiveFinger = new Map();

let startAbstand = 0;
let startZoom = 1;

let startZoomX = 0;
let startZoomY = 0;

let startMitteX = 0;
let startMitteY = 0;

let bewegungsStartX = 0;
let bewegungsStartY = 0;

let letzteTouchZeit = 0;
let letzterTouchKlick = 0;

let letzterTapX = 0;
let letzterTapY = 0;

let pinchVerwendet = false;
let gesteBewegt = false;
let letzteGesteZeit = 0;

let gesteTyp = null;

let klickUnterdrueckenBis = 0;


// ========================================
// HILFSFUNKTIONEN
// ========================================

function fingerAbstand(a, b) {

    return Math.hypot(
        a.x - b.x,
        a.y - b.y
    );
}


function fingerMitte(a, b) {

    return {

        x: (a.x + b.x) / 2,
        y: (a.y + b.y) / 2

    };
}


function fingerPosition(e) {

    return {

        x: e.clientX,
        y: e.clientY

    };
}


// ========================================
// LIGHTBOX-GESTEN INITIALISIEREN
// ========================================

function lightboxSteuerungInitialisieren() {


   
    // ------------------------------------
    // HINTERGRUNDKLICK ZUM SCHLIESSEN
    // ------------------------------------

    lightboxElement.addEventListener("click", function(e) {

        // Klick nach einer Wischbewegung ignorieren

        if (Date.now() < klickUnterdrueckenBis) {

            e.preventDefault();
            e.stopPropagation();
            return;
        }

        const eintrag = bilder[aktuellesBild];

        if (!eintrag) return;

        // Direkter Klick auf den Lightbox-Hintergrund

        if (e.target === lightboxElement) {
            closeLightbox();
            return;
        }

        // Klick auf den schwarzen seitlichen Rand
        // bei Foto oder Video schließt die Lightbox

        if (
            eintrag.typ === "bild" ||
            eintrag.typ === "video"
        ) {

            const medium = eintrag.typ === "bild"
                ? grossesBildElement
                : grossesVideoElement;

            const bereich = medium.getBoundingClientRect();

            const seitlicherRand =
                e.clientX < bereich.left ||
                e.clientX > bereich.right;

            const innerhalbDerHoehe =
                e.clientY >= bereich.top &&
                e.clientY <= bereich.bottom;

            if (seitlicherRand && innerhalbDerHoehe) {
                closeLightbox();
            }
        }

    }, true);



    
    
  
    // ------------------------------------
    // POINTERDOWN
    // ------------------------------------

    lightboxElement.addEventListener("pointerdown", function(e) {

        const eintrag = bilder[aktuellesBild];

        if (!eintrag) return;
        if (e.pointerType === "mouse" && e.button !== 0) return;

        const lightboxBereich = lightboxElement.getBoundingClientRect();

        const aufBedienelement =
            e.target.closest &&
            e.target.closest("#lightbox button, #lightbox a, #zoomStatus");

        if (aufBedienelement) return;

        // FOTO
        if (eintrag.typ === "bild") {

            const aufFoto = e.target === grossesBildElement;
            const bildBereich = grossesBildElement.getBoundingClientRect();

            const innerhalbLightbox =
                e.clientX >= lightboxBereich.left &&
                e.clientX <= lightboxBereich.right &&
                e.clientY >= lightboxBereich.top &&
                e.clientY <= lightboxBereich.bottom;

            const aufRand =
                zoomStufe === 1 &&
                e.target !== grossesBildElement &&
                innerhalbLightbox &&
                (
                    e.clientX < bildBereich.left ||
                    e.clientX > bildBereich.right ||
                    e.clientY < bildBereich.top ||
                    e.clientY > bildBereich.bottom
                );

            if (!aufFoto && !aufRand) return;

            gesteTyp = "bild";
        }

        // TAGES-TRENNER
        else if (eintrag.typ === "trenner") {

            if (
                !e.target.closest ||
                !e.target.closest(".tagesTrenner")
            ) {
                return;
            }

            gesteTyp = "trenner";
        }

        // VIDEO
        else if (eintrag.typ === "video") {

            const videoBereich = grossesVideoElement.getBoundingClientRect();

            const aufVideo = e.target === grossesVideoElement;
            const aufOverlay = e.target === videoOverlayElement;

            const innerhalbLightbox =
                e.clientX >= lightboxBereich.left &&
                e.clientX <= lightboxBereich.right &&
                e.clientY >= lightboxBereich.top &&
                e.clientY <= lightboxBereich.bottom;

            const aufRand =
                !aufVideo &&
                !aufOverlay &&
                innerhalbLightbox &&
                (
                    e.clientX < videoBereich.left ||
                    e.clientX > videoBereich.right ||
                    e.clientY < videoBereich.top ||
                    e.clientY > videoBereich.bottom
                );

            if (!aufVideo && !aufRand && !aufOverlay) return;

            if (aufVideo) {

                // Unteren Bereich für Videosteuerung freihalten
                if (e.clientY > videoBereich.bottom - 65) return;
            }

            gesteTyp = "video";
        }

        else {
            return;
        }

        if (aktiveFinger.size >= 2) return;

        if (gesteTyp !== "video") {
            e.preventDefault();
        }

        try {
            e.target.setPointerCapture(e.pointerId);
        } catch (fehler) {
            return;
        }

        aktiveFinger.set(
            e.pointerId,
            fingerPosition(e)
        );

        bewegungsStartX = e.clientX;
        bewegungsStartY = e.clientY;

        startZoomX = zoomX;
        startZoomY = zoomY;

        gesteBewegt = false;

        if (aktiveFinger.size === 2) {

            const finger = [...aktiveFinger.values()];

            startAbstand = fingerAbstand(
                finger[0],
                finger[1]
            );

            startZoom = zoomStufe;

            startZoomX = zoomX;
            startZoomY = zoomY;

            const mitte = fingerMitte(
                finger[0],
                finger[1]
            );

            startMitteX = mitte.x;
            startMitteY = mitte.y;

            pinchVerwendet = true;
        }

    });





    // ------------------------------------
    // POINTERMOVE
    // ------------------------------------

    lightboxElement.addEventListener("pointermove", function(e) {

        if (!aktiveFinger.has(e.pointerId)) return;

        aktiveFinger.set(
            e.pointerId,
            fingerPosition(e)
        );

        const differenzX = e.clientX - bewegungsStartX;
        const differenzY = e.clientY - bewegungsStartY;

        if (
            Math.abs(differenzX) > 8 ||
            Math.abs(differenzY) > 8
        ) {

            gesteBewegt = true;
        }

        if (gesteBewegt) {
            e.preventDefault();
        }

        // PINCH-ZOOM NUR BEI FOTOS

        if (
            aktiveFinger.size === 2 &&
            gesteTyp === "bild"
        ) {

            const finger = [...aktiveFinger.values()];

            const abstand = fingerAbstand(
                finger[0],
                finger[1]
            );

            const mitte = fingerMitte(
                finger[0],
                finger[1]
            );

            if (startAbstand > 0) {

                zoomStufe = Math.max(
                    1,
                    Math.min(
                        6,
                        startZoom * (abstand / startAbstand)
                    )
                );

                if (zoomStufe === 1) {

                    zoomX = 0;
                    zoomY = 0;

                } else {

                    zoomX = startZoomX +
                        (mitte.x - startMitteX);

                    zoomY = startZoomY +
                        (mitte.y - startMitteY);
                }

                zoomAnwenden();
            }

            return;
        }

        // GEZOOMTES FOTO VERSCHIEBEN

        if (
            aktiveFinger.size === 1 &&
            gesteTyp === "bild" &&
            zoomStufe > 1
        ) {

            zoomX = startZoomX +
                (e.clientX - bewegungsStartX);

            zoomY = startZoomY +
                (e.clientY - bewegungsStartY);

            zoomAnwenden();
        }

    });


    // ------------------------------------
    // POINTERUP
    // ------------------------------------

    lightboxElement.addEventListener("pointerup", function(e) {

        if (!aktiveFinger.has(e.pointerId)) return;

        aktiveFinger.delete(e.pointerId);

        // Nach Pinch mit einem Finger weiterarbeiten

        if (aktiveFinger.size === 1) {

            const verbleibenderFinger =
                [...aktiveFinger.values()][0];

            bewegungsStartX = verbleibenderFinger.x;
            bewegungsStartY = verbleibenderFinger.y;

            startZoomX = zoomX;
            startZoomY = zoomY;

            startAbstand = 0;

            return;
        }

        if (aktiveFinger.size !== 0) return;

        const differenzX = e.clientX - bewegungsStartX;
        const differenzY = e.clientY - bewegungsStartY;

        const jetzt = Date.now();

        // PINCH BEENDET

        if (pinchVerwendet) {

            letzteTouchZeit = 0;
            letzterTouchKlick = jetzt;

            pinchVerwendet = false;
            startAbstand = 0;

            letzteGesteZeit = jetzt;
            klickUnterdrueckenBis = jetzt + 600;

            gesteTyp = null;

            return;
        }

        // HORIZONTALE BEWEGUNG

        const horizontaleBewegung =
            Math.abs(differenzX) > 70 &&
            Math.abs(differenzX) > Math.abs(differenzY);

        const darfBlaettern =
            gesteTyp === "trenner" ||
            gesteTyp === "video" ||
            (gesteTyp === "bild" && zoomStufe === 1);

        if (horizontaleBewegung && darfBlaettern) {

            klickUnterdrueckenBis = jetzt + 700;

            letzteTouchZeit = 0;
            letzterTouchKlick = jetzt;
            letzteGesteZeit = jetzt;

            const richtung = differenzX < 0 ? "weiter" : "zurueck";

            gesteTyp = null;
            startAbstand = 0;

            if (richtung === "weiter") {
                nextImage();
            } else {
                prevImage();
            }

            return;
        }

        // DOPPELTIPPEN NUR BEI FOTOS

        const tapBewegung =
            Math.abs(differenzX) < 15 &&
            Math.abs(differenzY) < 15;

        if (
            gesteTyp === "bild" &&
            e.pointerType !== "mouse" &&
            tapBewegung
        ) {

            const tapAbstand = Math.hypot(
                e.clientX - letzterTapX,
                e.clientY - letzterTapY
            );

            if (
                jetzt - letzteTouchZeit < 400 &&
                tapAbstand < 40
            ) {

                if (zoomStufe === 1) {

                    zoomStufe = 2;
                    zoomX = 0;
                    zoomY = 0;

                    zoomAnwenden();

                } else {

                    zoomZuruecksetzen();
                }

                letzteTouchZeit = 0;

            } else {

                letzteTouchZeit = jetzt;

                letzterTapX = e.clientX;
                letzterTapY = e.clientY;
            }

            letzterTouchKlick = jetzt;
        }

        if (gesteBewegt) {

            letzteTouchZeit = 0;
            letzteGesteZeit = jetzt;
            klickUnterdrueckenBis = jetzt + 600;
        }

        startAbstand = 0;
        gesteTyp = null;

    });


    // ------------------------------------
    // POINTERCANCEL
    // ------------------------------------

    lightboxElement.addEventListener("pointercancel", function(e) {

        aktiveFinger.delete(e.pointerId);

        if (aktiveFinger.size < 2) {
            startAbstand = 0;
        }

        pinchVerwendet = false;
        letzteTouchZeit = 0;
        gesteTyp = null;

    });


    // ------------------------------------
    // MAUS: ZOOM MIT MAUSRAD
    // ------------------------------------

    grossesBildElement.addEventListener("wheel", function(e) {

        e.preventDefault();

        zoomStufe = Math.max(
            1,
            Math.min(
                6,
                zoomStufe + (e.deltaY < 0 ? 0.25 : -0.25)
            )
        );

        if (zoomStufe === 1) {

            zoomX = 0;
            zoomY = 0;
        }

        zoomAnwenden();

    }, { passive: false });


    // ------------------------------------
    // MAUS: ZOOM DURCH KLICK
    // ------------------------------------

    grossesBildElement.addEventListener("click", function(e) {

        e.stopPropagation();

        if (Date.now() - letzteGesteZeit < 500) return;

        if (Date.now() - letzterTouchKlick < 500) return;

        zoomWechseln();

    });

}


// ========================================
// FENSTERGRÖSSE
// ========================================

window.addEventListener("resize", function() {

    if (zoomStufe > 1) {
        zoomAnwenden();
    }

});

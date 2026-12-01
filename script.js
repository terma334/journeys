
// ========================================
// LIGHTBOX, SLIDESHOW UND TV-ZOOM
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

    if (!lightboxElement || !grossesBildElement ||
        !grossesVideoElement || !beschreibungElement ||
        !videoOverlayElement) {
        return false;
    }

    if (!zoomStatusElement) {

        zoomStatusElement = document.createElement("div");
        zoomStatusElement.id = "zoomStatus";
        zoomStatusElement.setAttribute("aria-live", "polite");
        lightboxElement.appendChild(zoomStatusElement);

    }

    // Ereignis-Listener erst einrichten,
    // nachdem alle Elemente vorhanden sind.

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
// ZOOMSTATUS ANZEIGEN
// ========================================

function zoomStatusAktualisieren() {

    if (!zoomStatusElement) return;

    if (zoomStufe === 1) {

        zoomStatusElement.textContent =
            "Gesamtansicht · OK: Zoom";

        zoomStatusElement.style.display = "block";

    } else {

        zoomStatusElement.textContent =
            zoomStufe.toFixed(1) +
            "× Zoom · Pfeile: Ausschnitt verschieben · OK: Zoom ändern";

        zoomStatusElement.style.display = "block";

    }

}


// ========================================
// BILDGRÖSSE UND ZOOM BEGRENZEN
// ========================================

function zoomGrenzenBerechnen() {

    if (!grossesBildElement || zoomStufe === 1) {
        return;
    }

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

    zoomZuruecksetzen();

    grossesBildElement.style.display = "none";
    grossesVideoElement.style.display = "none";
    videoOverlayElement.style.display = "none";

    grossesVideoElement.pause();
    grossesVideoElement.removeAttribute("src");
    grossesVideoElement.load();


    // TAGES-TRENNER

    if (eintrag.typ === "trenner") {

        grossesBildElement.style.display = "none";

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

    }


    // VIDEO

    else if (eintrag.typ === "video") {

        grossesVideoElement.src = eintrag.datei;
        grossesVideoElement.style.display = "block";
        grossesVideoElement.load();

        videoOverlayElement.style.display = "flex";
        beschreibungElement.textContent = eintrag.text || "";

    }


    // NORMALES BILD

    else {

        grossesBildElement.src = eintrag.datei;
        grossesBildElement.style.display = "block";

        beschreibungElement.textContent = eintrag.text || "";

    }


    lightboxElement.style.display = "flex";

    zoomStatusAktualisieren();

}


// ========================================
// LIGHTBOX SCHLIESSEN
// ========================================

function closeLightbox() {

    if (!lightboxElementeInitialisieren()) return;

    grossesVideoElement.pause();
    grossesVideoElement.removeAttribute("src");
    grossesVideoElement.load();

    lightboxElement.style.display = "none";
    videoOverlayElement.style.display = "none";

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

    if (!lightboxElement ||
        lightboxElement.style.display !== "flex") {
        return;
    }

    const taste = e.key;


    // Zoom: OK / Enter / Leertaste

    if (taste === "Enter" || taste === " ") {

        e.preventDefault();
        zoomWechseln();
        return;

    }


    // Schließen: Escape / Backspace

    if (taste === "Escape" || taste === "Backspace") {

        e.preventDefault();
        closeLightbox();
        return;

    }


    // Bei Zoom verschieben die Pfeile das Foto.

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
            e.stopPropagation();
            bildAusschnittVerschieben("oben");

        }

        if (taste === "ArrowDown") {

            e.preventDefault();
            bildAusschnittVerschieben("unten");

        }

        return;

    }


    // In der Gesamtansicht blättern.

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

    video.play();

    document.getElementById("videoOverlay").style.display = "none";

}


// ========================================
// MENÜ
// ========================================

function toggleMenu() {

    document.getElementById("nav").classList.toggle("offen");

}


// ========================================
// SMARTPHONE UND MAUS:
// PINCH-ZOOM, VERSCHIEBEN UND BLÄTTERN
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

let touchBewegt = false;
let pinchVerwendet = false;

let letzterTapX = 0;
let letzterTapY = 0;


// ========================================
// HILFSFUNKTIONEN FÜR FINGER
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
// ZOOMSTEUERUNG INITIALISIEREN
// ========================================

function lightboxSteuerungInitialisieren() {


    // Hintergrundklick zum Schließen

    lightboxElement.addEventListener("click", function(e) {

        if (e.target === lightboxElement) {
            closeLightbox();
        }

    });


    // ------------------------------------
    // POINTERDOWN
    // ------------------------------------

    grossesBildElement.addEventListener("pointerdown", function(e) {

        if (e.pointerType === "mouse" && e.button !== 0) return;

        if (aktiveFinger.size >= 2) return;

        e.preventDefault();

        grossesBildElement.setPointerCapture(e.pointerId);

        aktiveFinger.set(
            e.pointerId,
            fingerPosition(e)
        );

        touchBewegt = false;

        if (aktiveFinger.size === 1) {

            bewegungsStartX = e.clientX;
            bewegungsStartY = e.clientY;

            startZoomX = zoomX;
            startZoomY = zoomY;

        }


        // Zweiter Finger: Pinch vorbereiten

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

    grossesBildElement.addEventListener("pointermove", function(e) {

        if (!aktiveFinger.has(e.pointerId)) return;

        e.preventDefault();

        aktiveFinger.set(
            e.pointerId,
            fingerPosition(e)
        );


        // Zwei Finger: stufenloser Pinch-Zoom

        if (aktiveFinger.size === 2) {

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

                const neuerZoom = Math.max(
                    1,
                    Math.min(
                        6,
                        startZoom * (abstand / startAbstand)
                    )
                );

                zoomStufe = neuerZoom;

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

            touchBewegt = true;

            return;

        }


        // Ein Finger: Bild verschieben,
        // wenn bereits hineingezoomt wurde.

        if (aktiveFinger.size === 1 && zoomStufe > 1) {

            zoomX = startZoomX +
                (e.clientX - bewegungsStartX);

            zoomY = startZoomY +
                (e.clientY - bewegungsStartY);

            zoomAnwenden();

            touchBewegt = true;

            return;

        }


        // Bewegung erkennen, damit ein Wischen
        // nicht als Doppeltippen gewertet wird.

        if (
            Math.abs(e.clientX - bewegungsStartX) > 8 ||
            Math.abs(e.clientY - bewegungsStartY) > 8
        ) {

            touchBewegt = true;

        }

    });


    // ------------------------------------
// POINTERUP
// ------------------------------------

grossesBildElement.addEventListener("pointerup", function(e) {

    if (!aktiveFinger.has(e.pointerId)) return;

    aktiveFinger.delete(e.pointerId);


    // Nach einem Pinch mit einem Finger
    // weiter verschieben können.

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


    // Nach einem Pinch nicht versehentlich blättern.

    if (pinchVerwendet) {

        letzteTouchZeit = 0;
        letzterTouchKlick = Date.now();

        pinchVerwendet = false;
        startAbstand = 0;

        return;

    }


    // WISCHEN: Bei normaler Bildgröße blättern.
    // Eine erkannte Fingerbewegung ist hier ausdrücklich erlaubt.

    if (
        zoomStufe === 1 &&
        Math.abs(differenzX) > 90 &&
        Math.abs(differenzX) > Math.abs(differenzY)
    ) {

        if (differenzX < 0) {
            nextImage();
        } else {
            prevImage();
        }

        letzteTouchZeit = 0;
        letzterTouchKlick = Date.now();

        return;

    }


    // DOPPELTIPPEN: Vergrößern oder zurücksetzen.

    const tapBewegung =
        Math.abs(differenzX) < 15 &&
        Math.abs(differenzY) < 15;

    const jetzt = Date.now();

    const tapAbstand = Math.hypot(
        e.clientX - letzterTapX,
        e.clientY - letzterTapY
    );

    if (
        tapBewegung &&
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

    } else if (tapBewegung) {

        letzteTouchZeit = jetzt;

        letzterTapX = e.clientX;
        letzterTapY = e.clientY;

    } else {

        letzteTouchZeit = 0;

    }


    letzterTouchKlick = jetzt;

    startAbstand = 0;

});


    // ------------------------------------
    // POINTERCANCEL
    // ------------------------------------

    grossesBildElement.addEventListener("pointercancel", function(e) {

        aktiveFinger.delete(e.pointerId);

        if (aktiveFinger.size < 2) {
            startAbstand = 0;
        }

        pinchVerwendet = false;
        letzteTouchZeit = 0;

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

        // Touch-Klicks nicht zusätzlich verarbeiten.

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

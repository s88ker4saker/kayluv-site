/*
 * Countdown to the concert, counted in America/Denver wherever the
 * visitor happens to be. It never shows zero or a negative number: day 0
 * has its own note, and from Dec 12 the section becomes a thank-you —
 * note-thanks.webp, which is the state the page rests in now.
 *
 * Caleb photographs a hand-painted sticky note for each day. PHOTO_DAYS
 * lists the ones that exist; any day not listed falls back to the drawn
 * note, so a missing photo degrades quietly instead of leaving a hole.
 * To add one: drop assets/notes/note-N.webp in and add N here.
 */
(function () {
  "use strict";

  var CONCERT = { y: 2026, m: 12, d: 11 };
  var TZ = "America/Denver";
  var PHOTO_DAYS = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9];

  var label  = document.getElementById("countdown-label");
  var note   = document.getElementById("note");
  var number = document.getElementById("note-number");
  var photo  = document.getElementById("note-photo");
  if (!label || !note || !number) return;

  function denverTodayUTC() {
    var p = new Intl.DateTimeFormat("en-CA", {
      timeZone: TZ, year: "numeric", month: "2-digit", day: "2-digit"
    }).format(new Date()).split("-");
    return Date.UTC(+p[0], +p[1] - 1, +p[2]);
  }

  function showDrawn(labelText, noteText, isText) {
    if (photo) { photo.hidden = true; photo.removeAttribute("src"); }
    note.hidden = false;
    label.hidden = false;
    label.textContent = labelText;
    number.textContent = noteText;
    note.classList.toggle("is-text", !!isText);
  }

  function showPhoto(name, alt) {
    // `name` is a day number or a word; both name a file in assets/notes.
    photo.onerror = function () { showDrawn("", "Thank you.", true); };
    photo.src = "/assets/notes/note-" + name + ".webp";
    photo.alt = alt || (name + (name === 1 ? " day" : " days") + " until the concert");
    photo.hidden = false;
    note.hidden = true;
    label.hidden = true;   // the photo says it in Caleb's own hand
  }

  function render() {
    var days = Math.round(
      (Date.UTC(CONCERT.y, CONCERT.m - 1, CONCERT.d) - denverTodayUTC()) / 86400000
    );

    if (days > 0) {
      if (photo && PHOTO_DAYS.indexOf(days) !== -1) showPhoto(days);
      else showDrawn(days === 1 ? "day until the concert" : "days until the concert",
                     String(days), false);
    } else if (days === 0) {
      if (photo && PHOTO_DAYS.indexOf(0) !== -1) {
        showPhoto(0, "The concert is tonight. I\u2019ll see you all there.");
      } else {
        showDrawn("", "Tonight.", true);
      }
      addProgramLink();
    } else {
      // After the concert the note is Caleb's thank-you, in his own hand.
      if (photo) {
        showPhoto("thanks", "Thank you. See you all soon.");
      } else {
        showDrawn("", "Thank you.", true);
      }
      addProgramLink();
    }
  }

  function addProgramLink() {
    if (document.getElementById("program-link")) return;
    var a = document.createElement("a");
    a.id = "program-link";
    a.className = "note-link";
    a.href = "/program";
    a.textContent = "Read the program →";
    note.insertAdjacentElement("afterend", a);
  }

  render();
  setInterval(render, 60 * 60 * 1000);   // survive local midnight
})();

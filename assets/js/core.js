"use strict";
/* Constantes, petits utilitaires et état partagé (chargé en premier). */

const BAR_TO_PSI = 14.5038;
const DATA_URL = "./assets/data/tyre_pressure.json";
const COPYRIGHT_URL = "./assets/content/copyright.md";
const ICON_URL = "./assets/images/favicon-256.png";
const SETTINGS_KEY = "tipca-settings";
const PROFILES_KEY = "tipca-profiles";

const $ = (id) => document.getElementById(id);
const el = (tag, props = {}, ...kids) => {
  const n = Object.assign(document.createElement(tag), props);
  kids.forEach((k) => n.append(k));
  return n;
};
const bySort = (a, b) => a.sort_order - b.sort_order;

/* État : discipline choisie, réponses (values[indexÉtape] = nombre pour un slider, index d'option en chaîne
   ou "" sinon) et nom du profil chargé / enregistré en dernier. */
let DATA = [];
let disc = null;
let values = {};
let currentProfile = "";

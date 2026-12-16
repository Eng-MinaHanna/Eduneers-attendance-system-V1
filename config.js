// Eduneers — central API configuration.
// These are the Google Apps Script deployments used by the app.
// Update the URLs here ONLY — index.js, grades.js and batch-attendance.js
// read them from window.EDUNEERS_CONFIG (with a hardcoded fallback).
window.EDUNEERS_CONFIG = {
  CENTRAL_LINKS_API: "https://script.google.com/macros/s/AKfycbxFT_0yMGQMp2tK_F3G_ndN-b5URC-PQOxaT63rLPExzCNyV6p9-UKGpKELVnJbc2LA/exec",
  ATTENDANCE_API_URL: "https://script.google.com/macros/s/AKfycbw6v50o3s8mR5_D4-L9wE8j6D7eM8lO7fE2zK_O5I8S71577H3T4F9M49D6B8o/exec",
  GRADES_API_URL: "https://script.google.com/macros/s/AKfycbyATAge8KOnxJorTSRBKhp01ZNC292S0ScLyUGqyAO8WIJaDbNJi_8htuQhoRNooHrI/exec",
  // Certificates upload/email and the comparison page historically used
  // their own deployments. They live here now so every backend URL is
  // changed in this file only; merging them into the deployments above
  // requires the Apps Script actions (uploadToDrive, getComparisonData)
  // to exist there first.
  CERTIFICATES_API_URL: "https://script.google.com/macros/s/AKfycbyJEb3_K7ORGnidD1GT6AjDS3kGgHjBMMAZ7iKT7tkI4JKR7pfRknMl-UumqqWW_5Hk3Q/exec",
  COMPARISON_ATTENDANCE_API_URL: "https://script.google.com/macros/s/AKfycbyQlZlxpCyr68rjjsxGmXrPcLk0X7agsGEpG6YaGGNZwTvPY3sSbx2td5blRPP6oqbfhg/exec",
  COMPARISON_GRADES_API_URL: "https://script.google.com/macros/s/AKfycbx715VQ1MfNK_yLaX6m2rrNaGrJANjIGss9ysM4Sv8z6npcjVJOdnGZZDbJL74-oxDu/exec",
  COMPARISON_EXTRA_API_URL: "https://script.google.com/macros/s/AKfycbz06d7stdEv5_4m529xIKToSNiR-_pciUDFcdhFQXA7RrE9rt_Puv8dhBdpR4V5L3XioQ/exec",
  LOGIN_API_URL: "https://script.google.com/macros/s/AKfycbw-oytOWrgERm2yXu-NagMlyS14HlUGeAlsWqrZl2SwRJIi0IDL1AH2VduQvsmIIkNgFA/exec"
};

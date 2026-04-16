import { Firestore } from "@google-cloud/firestore"; // We need type only, or any

export function sanitizeFirestoreData(data: any): any {
  if (data === null || data === undefined) return data;

  // Firestore Timestamp handling
  if (data && typeof data.toDate === "function") {
    // Retain it as a semantic object so we don't guess if it's a date or a string
    return { __type: "datetime", value: data.toDate().toISOString() };
  }

  // Firestore DocumentReference handling
  if (data && typeof data.path === "string" && data.firestore) {
    return { __type: "reference", path: data.path };
  }

  // Firestore GeoPoint handling
  if (data && typeof data.latitude === "number" && typeof data.longitude === "number") {
    return { __type: "geopoint", latitude: data.latitude, longitude: data.longitude };
  }

  if (Array.isArray(data)) {
    return data.map((item) => sanitizeFirestoreData(item));
  }

  if (typeof data === "object") {
    // Attempt standard clone to strip out any remaining custom class prototypes
    const sanitized: any = {};
    for (const key in data) {
      if (Object.prototype.hasOwnProperty.call(data, key)) {
        sanitized[key] = sanitizeFirestoreData(data[key]);
      }
    }
    return sanitized;
  }

  return data;
}

export function deserializeFirestoreData(db: any, data: any): any {
  if (data === null || data === undefined) return data;

  if (Array.isArray(data)) {
    return data.map((item) => deserializeFirestoreData(db, item));
  }

  if (typeof data === "object") {
    if (data.__type === "reference" && typeof data.path === "string") {
      return db.doc(data.path);
    }
    if (data.__type === "datetime" && typeof data.value === "string") {
      return new Date(data.value);
    }
    if (data.__type === "geopoint" && typeof data.latitude === "number") {
      const { GeoPoint } = require("@google-cloud/firestore");
      return new GeoPoint(data.latitude, data.longitude);
    }
    const deserialized: any = {};
    for (const key in data) {
      if (Object.prototype.hasOwnProperty.call(data, key)) {
        deserialized[key] = deserializeFirestoreData(db, data[key]);
      }
    }
    return deserialized;
  }

  return data;
}

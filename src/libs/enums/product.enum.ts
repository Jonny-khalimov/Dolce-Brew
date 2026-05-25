export enum ProductSize {
    REGULAR = "REGULAR",
    LARGE = "LARGE",
    EXTRA_LARGE = "EXTRA_LARGE",
    SET = "SET" , // (COFFEE+DESSERT ) 
    SCOOP = "SCOOP" 
}

export enum ProductVolume {
    REGULAR = 450,
    LARGE = 600,
    EXTRA_LARGE = 1,
    SCOOP = 80
    // REGULAR (350–450 ml)
    // LARGE (500-600 ml)
    // EXTRA LARGE (700 ml - 1 LITER)
}

export enum ProductStatus {
    PAUSE = "PAUSE",
    PROCESS = "PROCESS",
    DELETE = "DELETE"
}

export enum ProductCollection {
    COFFEE = "COFFEE",
    NON_COFFEE = "NON_COFFEE",
    TEA = "TEA",
    ADE = "ADE",
    SMOOTHIE = "SMOOTHIE",
    DESSERT = "DESSERT",
    OTHER = "OTHER",
    SIGNATURE = "SIGNATURE"
}

export enum ProductCategory {
  COFFEE = "COFFEE",
  JUICE = "JUICE",
  NON_COFFEE = "NON_COFFEE",
  SMOOTHIE = "SMOOTHIE",
  DESSERTS = "DESSERTS",
}

export enum ProductTemperature {
  HOT = "HOT",
  ICE = "ICE",
}
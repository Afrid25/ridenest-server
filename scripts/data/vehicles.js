// Demo gari gulor data (client er mock theke copy kora). _id ar ownerId fake, seed script ta fele dey.
const photo = (id) =>
  `https://images.unsplash.com/photo-${id}?w=800&q=80&auto=format&fit=crop`;

const baseVehicle = { ownerId: "owner-1", status: "published" };

export const vehicles = [
  {
    ...baseVehicle, _id: "v01", category: "car", title: "Toyota Axio 2018", brand: "Toyota",
    location: "Dhaka", year: 2018, pricePerDay: 3500, rentalModes: ["self_drive", "with_driver"],
    description: "Clean and comfortable sedan, good for family trips.",
    images: [photo("1621007947382-bb3c3994e3fb"), photo("1581862142388-23e1c52ca091"), photo("1546545817-27f0fb006153")], createdAt: "2026-12-20T10:00:00.000Z",
  },
  {
    ...baseVehicle, _id: "v02", category: "car", title: "Toyota Allion 2017", brand: "Toyota",
    location: "Chattogram", year: 2017, pricePerDay: 4000, rentalModes: ["self_drive", "with_driver"],
    description: "Smooth ride with plenty of legroom.",
    images: [photo("1623869675781-80aa31012a5a")], createdAt: "2026-12-19T10:00:00.000Z",
  },
  {
    ...baseVehicle, _id: "v03", category: "car", title: "Toyota Corolla 2019", brand: "Toyota",
    location: "Sylhet", year: 2019, pricePerDay: 4500, rentalModes: ["self_drive"],
    description: "Reliable and fuel efficient.",
    images: [photo("1749058983232-59b967855b18")], createdAt: "2026-12-18T10:00:00.000Z",
  },
  {
    ...baseVehicle, _id: "v04", category: "car", title: "Honda Vezel 2016", brand: "Honda",
    location: "Dhaka", year: 2016, pricePerDay: 5500, rentalModes: ["self_drive", "with_driver"],
    description: "Compact SUV with a high seating position.",
    images: [photo("1519641471654-76ce0107ad1b")], createdAt: "2026-12-17T10:00:00.000Z",
  },
  {
    ...baseVehicle, _id: "v05", category: "car", title: "Mitsubishi Pajero Sport 2017", brand: "Mitsubishi",
    location: "Rajshahi", year: 2017, pricePerDay: 9000, rentalModes: ["with_driver"],
    description: "Strong SUV for long and rough roads.",
    images: [photo("1693532331766-bfcec4163ce4")], createdAt: "2026-12-16T10:00:00.000Z",
  },
  {
    ...baseVehicle, _id: "v06", category: "car", title: "Toyota Noah 2015", brand: "Toyota",
    location: "Dhaka", year: 2015, pricePerDay: 6000, rentalModes: ["self_drive", "with_driver"],
    description: "Seven seats, good for big families.",
    images: [photo("1675311183084-755007dbb223")], createdAt: "2026-12-15T10:00:00.000Z",
  },
  {
    ...baseVehicle, _id: "v07", category: "car", title: "Toyota Hiace 2014", brand: "Toyota",
    location: "Cox's Bazar", year: 2014, pricePerDay: 8000, rentalModes: ["with_driver"],
    description: "Spacious van for group tours.",
    images: [photo("1653978681856-ab2f1feb221b")], createdAt: "2026-12-14T10:00:00.000Z",
  },
  {
    ...baseVehicle, _id: "v08", category: "car", title: "Suzuki Swift 2018", brand: "Suzuki",
    location: "Khulna", year: 2018, pricePerDay: 3000, rentalModes: ["self_drive"],
    description: "Small and easy to drive in the city.",
    images: [photo("1541899481282-d53bffe3c35d")], createdAt: "2026-12-13T10:00:00.000Z",
  },
  {
    ...baseVehicle, _id: "v09", category: "bike", title: "Yamaha R15 V3", brand: "Yamaha",
    location: "Dhaka", year: 2021, pricePerDay: 1800, rentalModes: ["self_drive"],
    description: "Sporty 155cc bike with a sharp look.",
    images: [photo("1568772585407-9361f9bf3a87"), photo("1645818702734-f4e522a3982e")], createdAt: "2026-12-12T10:00:00.000Z",
  },
  {
    ...baseVehicle, _id: "v10", category: "bike", title: "Suzuki Gixxer SF", brand: "Suzuki",
    location: "Chattogram", year: 2022, pricePerDay: 1500, rentalModes: ["self_drive"],
    description: "Fully faired 155cc bike, comfortable on highways.",
    images: [photo("1609630875171-b1321377ee65")], createdAt: "2026-12-11T10:00:00.000Z",
  },
  {
    ...baseVehicle, _id: "v11", category: "bike", title: "Bajaj Pulsar 150", brand: "Bajaj",
    location: "Sylhet", year: 2020, pricePerDay: 1000, rentalModes: ["self_drive"],
    description: "Everyday bike with good mileage.",
    images: [photo("1508357941501-0924cf312bbd")], createdAt: "2026-12-10T10:00:00.000Z",
  },
  {
    ...baseVehicle, _id: "v12", category: "bike", title: "Honda CB Hornet 160R", brand: "Honda",
    location: "Rajshahi", year: 2021, pricePerDay: 1400, rentalModes: ["self_drive"],
    description: "Light, quick and easy to handle.",
    images: [photo("1619771914272-e3c1ba17ba4d")], createdAt: "2026-12-09T10:00:00.000Z",
  },
  {
    ...baseVehicle, _id: "v13", category: "bike", title: "Honda Dio Scooter", brand: "Honda",
    location: "Dhaka", year: 2020, pricePerDay: 800, rentalModes: ["self_drive"],
    description: "Simple scooter for short city trips.",
    images: [photo("1503434396599-58ba8a18d932")], createdAt: "2026-12-08T10:00:00.000Z",
  },
  {
    ...baseVehicle, _id: "v14", category: "bike", title: "TVS Apache RTR 160", brand: "TVS",
    location: "Khulna", year: 2019, pricePerDay: 1100, rentalModes: ["self_drive"],
    description: "Strong pickup and a stable ride.",
    images: [photo("1645818481640-c0be89188521")], createdAt: "2026-12-07T10:00:00.000Z",
  },
];

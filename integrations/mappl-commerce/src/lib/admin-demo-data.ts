import type { InventoryItem, Order, Customer } from "@/components/admin/types";

export const demoInventory: InventoryItem[] = [
  {
    id: "shirt-s",
    name: "Wiesen-Shirt",
    variant: "Natur / S",
    sku: "MPL-WS-S",
    stock: 18,
    reserved: 2,
    lowStockThreshold: 5,
  },
  {
    id: "shirt-m",
    name: "Wiesen-Shirt",
    variant: "Natur / M",
    sku: "MPL-WS-M",
    stock: 7,
    reserved: 3,
    lowStockThreshold: 5,
  },
  {
    id: "shirt-l",
    name: "Wiesen-Shirt",
    variant: "Natur / L",
    sku: "MPL-WS-L",
    stock: 0,
    reserved: 0,
    lowStockThreshold: 5,
  },
  {
    id: "tote",
    name: "Streuobst-Beutel",
    variant: "Natur / Einheitsgröße",
    sku: "MPL-SB-01",
    stock: 42,
    reserved: 4,
    lowStockThreshold: 8,
  },
  {
    id: "cap",
    name: "Daheim-Cap",
    variant: "Moosgrün / Verstellbar",
    sku: "MPL-DC-01",
    stock: 12,
    reserved: 1,
    lowStockThreshold: 5,
  },
];

const lena = {
  name: "Lena Beispiel",
  email: "lena@example.com",
  address: [
    "Lena Beispiel",
    "Wiesenweg 12",
    "65520 Bad Camberg",
    "Deutschland",
  ],
};
export const demoOrders: Order[] = [
  {
    id: "1042",
    number: "MPL-1042",
    createdAt: "2026-11-07T09:30:00+01:00",
    customer: lena,
    status: "open",
    payment: "paid",
    items: [
      {
        id: "shirt-m",
        name: "Wiesen-Shirt",
        variant: "Natur / M",
        quantity: 1,
        unitPrice: 2900,
      },
      {
        id: "tote",
        name: "Streuobst-Beutel",
        variant: "Natur",
        quantity: 1,
        unitPrice: 1600,
      },
    ],
    shipping: 490,
  },
  {
    id: "1041",
    number: "MPL-1041",
    createdAt: "2026-11-06T16:15:00+01:00",
    customer: {
      name: "Jonas Muster",
      email: "jonas@example.com",
      address: [
        "Jonas Muster",
        "Apfelgasse 4",
        "65520 Bad Camberg",
        "Deutschland",
      ],
    },
    status: "open",
    payment: "pending",
    items: [
      {
        id: "cap",
        name: "Daheim-Cap",
        variant: "Moosgrün",
        quantity: 1,
        unitPrice: 2400,
      },
    ],
    shipping: 490,
  },
  {
    id: "1040",
    number: "MPL-1040",
    createdAt: "2026-11-05T10:00:00+01:00",
    customer: {
      name: "Mara Demo",
      email: "mara@example.com",
      address: [
        "Mara Demo",
        "Kelterstraße 8",
        "65520 Bad Camberg",
        "Deutschland",
      ],
    },
    status: "shipped",
    payment: "paid",
    items: [
      {
        id: "tote",
        name: "Streuobst-Beutel",
        variant: "Natur",
        quantity: 2,
        unitPrice: 1600,
      },
    ],
    shipping: 490,
  },
  {
    id: "1039",
    number: "MPL-1039",
    createdAt: "2026-11-04T14:45:00+01:00",
    customer: lena,
    status: "cancelled",
    payment: "refunded",
    items: [
      {
        id: "shirt-s",
        name: "Wiesen-Shirt",
        variant: "Natur / S",
        quantity: 1,
        unitPrice: 2900,
      },
    ],
    shipping: 490,
  },
];

export const demoCustomers: Customer[] = [
  {
    id: "lena",
    name: "Lena Beispiel",
    email: "lena@example.com",
    city: "Bad Camberg",
    orders: 2,
    totalSpent: 4990,
  },
  {
    id: "jonas",
    name: "Jonas Muster",
    email: "jonas@example.com",
    city: "Bad Camberg",
    orders: 1,
    totalSpent: 0,
  },
  {
    id: "mara",
    name: "Mara Demo",
    email: "mara@example.com",
    city: "Bad Camberg",
    orders: 1,
    totalSpent: 3690,
  },
];

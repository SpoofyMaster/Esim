"use client";
// Client catalog access: BleuSIM's validated price list (the same file the pages are built from), or the API when
// NEXT_PUBLIC_API_URL is set (it serves the same price list from the database).
import { priceListCatalog, PRICE_LIST_COVERAGE, priceListRegionCoverage } from "@bleusim/catalog";
import { createApiClient } from "@bleusim/api-client";
const API = process.env.NEXT_PUBLIC_API_URL;
export const catalog = API ? createApiClient(API).catalog : priceListCatalog;
export const COVERAGE = PRICE_LIST_COVERAGE;
export const regionCoverage = priceListRegionCoverage;
export const formatPrice = (amount: number, currency: string, locale = "en") =>
  new Intl.NumberFormat(locale, { style: "currency", currency, minimumFractionDigits: 2 }).format(amount);

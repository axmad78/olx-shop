import { useEffect, useState } from "react";
import * as api from "./api";
import type { Category, Listing, ListingFilters, Conversation, ChatMessage, MyAd } from "./types";
import { mockCategories, mockListings, mockConversations, mockMyAds } from "./mockData";

export function useCategories() {
  const [categories, setCategories] = useState<Category[]>(mockCategories);
  useEffect(() => {
    api.getCategories().then(setCategories);
  }, []);
  return categories;
}

export function useListings(filters: ListingFilters = {}) {
  const [listings, setListings] = useState<Listing[]>(mockListings);
  const [loading, setLoading] = useState(false);
  const key = JSON.stringify(filters);
  useEffect(() => {
    setLoading(true);
    api
      .getListings(filters)
      .then(setListings)
      .finally(() => setLoading(false));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key]);
  return { listings, loading };
}

export function useConversations() {
  const [conversations, setConversations] = useState<Conversation[]>(mockConversations);
  useEffect(() => {
    api.getConversations().then(setConversations);
  }, []);
  return conversations;
}

export function useMessages(conversationId: number | undefined) {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  useEffect(() => {
    if (conversationId === undefined) return;
    api.getMessages(conversationId).then(setMessages);
  }, [conversationId]);
  return [messages, setMessages] as const;
}

export function useMyAds() {
  const [myAds, setMyAds] = useState<MyAd[]>(mockMyAds);
  useEffect(() => {
    api.getMyAds().then(setMyAds);
  }, []);
  return myAds;
}

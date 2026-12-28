import type { Component } from "@/types/component";

const baseURL = process.env.NEXT_PUBLIC_API_URL;

export async function getComponents(): Promise<Component[]> {
  const response = await fetch(`${baseURL}/components`, {
    headers: { Accept: "application/json" },
  });

  if (!response.ok) throw new Error("Failed to load components");

  const json = await response.json();
  return json.data;
}

export async function getComponent(id: number): Promise<Component> {
  const response = await fetch(`${baseURL}/components/${id}`, {
    headers: { Accept: "application/json" },
  });

  if (!response.ok) throw new Error("Failed to load component");

  const json = await response.json();
  return json.data;
}

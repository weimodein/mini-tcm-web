import type { Component } from "@/types/component";
import type { TestCase, TestCaseStatus } from "@/types/test-case";
import { TestRun } from "@/types/test-run";
import type { Stats } from "@/types/stats";

const baseURL = process.env.NEXT_PUBLIC_API_URL;

export class ValidationError extends Error {
  errors: Record<string, string[]>;

  constructor(errors: Record<string, string[]>) {
    super("Validation failed");
    this.errors = errors;
  }
}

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

export async function createComponent(values: {
  name: string;
  route: string;
  description: string;
}): Promise<Component> {
  const response = await fetch(`${baseURL}/components`, {
    method: "POST",
    headers: {
      Accept: "application/json",
      "Content-Type": "application/json",
    },
    body: JSON.stringify(values),
  });

  if (response.status === 422) {
    const json = await response.json();
    throw new ValidationError(json.errors);
  }

  if (!response.ok) throw new Error("Failed to create component.");

  const json = await response.json();
  return json.data;
}

export async function updateComponent(
  id: number,
  values: {
    name: string;
    route: string;
    description: string;
  },
): Promise<Component> {
  const response = await fetch(`${baseURL}/components/${id}`, {
    method: "PUT",
    headers: {
      Accept: "application/json",
      "Content-Type": "application/json",
    },
    body: JSON.stringify(values),
  });

  if (response.status === 422) {
    const json = await response.json();
    throw new ValidationError(json.errors);
  }

  if (!response.ok) throw new Error("Failed to update component.");

  const json = await response.json();
  return json.data;
}

export async function getTestCases(
  componentId: number,
  status: string,
): Promise<TestCase[]> {
  const query = status === "all" ? "" : `?status=${status}`;

  const response = await fetch(
    `${baseURL}/components/${componentId}/test-cases${query}`,
    { headers: { Accept: "application/json" } },
  );

  if (!response.ok) throw new Error("Failed to load test cases");

  const json = await response.json();
  return json.data;
}

export async function createTestCase(
  componentId: number,
  values: {
    title: string;
    steps: string[];
    expected_result: string;
  },
): Promise<TestCase> {
  const response = await fetch(
    `${baseURL}/components/${componentId}/test-cases`,
    {
      method: "POST",
      headers: {
        Accept: "application/json",
        "Content-Type": "application/json",
      },
      body: JSON.stringify(values),
    },
  );

  if (response.status === 422) {
    const json = await response.json();
    throw new ValidationError(json.errors);
  }

  if (!response.ok) throw new Error("Failed to create test case.");

  const json = await response.json();
  return json.data;
}

export async function updateTestCaseStatus(
  id: number,
  status: TestCaseStatus,
): Promise<TestCase> {
  const response = await fetch(`${baseURL}/test-cases/${id}`, {
    method: "PATCH",
    headers: {
      Accept: "application/json",
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ status }),
  });

  if (!response.ok) throw new Error("Failed to update test case");

  const json = await response.json();
  return json.data;
}

export async function updateTestCase(
  id: number,
  values: {
    title: string;
    steps: string[];
    expected_result: string;
  },
): Promise<TestCase> {
  const response = await fetch(`${baseURL}/test-cases/${id}`, {
    method: "PATCH",
    headers: {
      Accept: "application/json",
      "Content-Type": "application/json",
    },
    body: JSON.stringify(values),
  });

  if (response.status === 422) {
    const json = await response.json();
    throw new ValidationError(json.errors);
  }

  if (!response.ok) throw new Error("Failed to update test case.");

  const json = await response.json();
  return json.data;
}

export async function deleteTestCase(id: number): Promise<void> {
  const response = await fetch(`${baseURL}/test-cases/${id}`, {
    // 1. which test case?
    method: "DELETE", // 2.
    headers: { Accept: "application/json" },
  });

  if (!response.ok) throw new Error("Failed to delete test case");
}

export async function deleteComponent(id: number): Promise<void> {
  const response = await fetch(`${baseURL}/components/${id}`, {
    method: "DELETE",
    headers: { Accept: "application/json" },
  });

  if (!response.ok) throw new Error("Failed to delete component");
}

export async function startRun(componentId: number): Promise<TestRun> {
  const response = await fetch(`${baseURL}/components/${componentId}/runs`, {
    method: "POST",
    headers: { Accept: "application/json" },
  });

  if (!response.ok) throw new Error("Failed to start the test run");

  const json = await response.json();
  return json.data;
}

export async function getRun(id: number): Promise<TestRun> {
  const response = await fetch(`${baseURL}/runs/${id}`, {
    headers: { Accept: "application/json" },
  });

  if (!response.ok) throw new Error("Failed to load the test run");

  const json = await response.json();
  return json.data;
}

export async function getRuns(componentId: number): Promise<TestRun[]> {
  const response = await fetch(`${baseURL}/components/${componentId}/runs`, {
    headers: { Accept: "application/json" },
  });

  if (!response.ok) throw new Error("Failed to load the run history");

  const json = await response.json();
  return json.data;
}

export async function getStats(): Promise<Stats> {
  const response = await fetch(`${baseURL}/stats`, {
    headers: { Accept: "application/json" },
  });

  if (!response.ok) throw new Error("Failed to load the stats");

  const json = await response.json();
  return json.data;
}

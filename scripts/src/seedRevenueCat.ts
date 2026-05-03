import { getUncachableRevenueCatClient } from "./revenueCatClient";

import {
  listProjects,
  createProject,
  listApps,
  createApp,
  listAppPublicApiKeys,
  listProducts,
  createProduct,
  listEntitlements,
  createEntitlement,
  attachProductsToEntitlement,
  listOfferings,
  createOffering,
  updateOffering,
  listPackages,
  createPackages,
  attachProductsToPackage,
  type App,
  type Product,
  type Project,
  type Entitlement,
  type Offering,
  type Package,
  type CreateProductData,
  type Duration,
} from "@replit/revenuecat-sdk";

const PROJECT_NAME = "Ludus At Home";

type PlanDef = {
  identifier: string;
  playIdentifier: string;
  displayName: string;
  duration: Duration;
  packageIdentifier: string;
  packageDisplayName: string;
  prices: { amount_micros: number; currency: string }[];
};

const PRODUCT_USER_FACING_TITLE = "Ludus Pro";

const PLANS: PlanDef[] = [
  {
    identifier: "ludus_pro_monthly",
    playIdentifier: "ludus_pro_monthly:monthly",
    displayName: "Ludus Pro Monthly",
    duration: "P1M",
    packageIdentifier: "$rc_monthly",
    packageDisplayName: "Monthly Subscription",
    prices: [{ amount_micros: 9990000, currency: "USD" }],
  },
  {
    identifier: "ludus_pro_annual",
    playIdentifier: "ludus_pro_annual:annual",
    displayName: "Ludus Pro Annual",
    duration: "P1Y",
    packageIdentifier: "$rc_annual",
    packageDisplayName: "Annual Subscription",
    prices: [{ amount_micros: 79990000, currency: "USD" }],
  },
];

const APP_STORE_APP_NAME = "Ludus At Home (iOS)";
const APP_STORE_BUNDLE_ID = "com.ludus.athome";
const PLAY_STORE_APP_NAME = "Ludus At Home (Android)";
const PLAY_STORE_PACKAGE_NAME = "com.ludus.athome";

const ENTITLEMENT_IDENTIFIER = "pro";
const ENTITLEMENT_DISPLAY_NAME = "Ludus Pro";

const OFFERING_IDENTIFIER = "default";
const OFFERING_DISPLAY_NAME = "Default Offering";

type TestStorePricesResponse = {
  object: string;
  prices: { amount_micros: number; currency: string }[];
};

async function seedRevenueCat() {
  const client = await getUncachableRevenueCatClient();

  let project: Project;
  const { data: existingProjects, error: listProjectsError } = await listProjects({
    client,
    query: { limit: 20 },
  });
  if (listProjectsError) throw new Error("Failed to list projects");

  const existingProject = existingProjects.items?.find((p) => p.name === PROJECT_NAME);
  if (existingProject) {
    console.log("Project already exists:", existingProject.id);
    project = existingProject;
  } else {
    const { data: newProject, error } = await createProject({
      client,
      body: { name: PROJECT_NAME },
    });
    if (error) throw new Error("Failed to create project");
    console.log("Created project:", newProject.id);
    project = newProject;
  }

  const { data: apps, error: listAppsError } = await listApps({
    client,
    path: { project_id: project.id },
    query: { limit: 20 },
  });
  if (listAppsError || !apps || apps.items.length === 0) {
    throw new Error("No apps found");
  }

  let app: App | undefined = apps.items.find((a) => a.type === "test_store");
  let appStoreApp: App | undefined = apps.items.find((a) => a.type === "app_store");
  let playStoreApp: App | undefined = apps.items.find((a) => a.type === "play_store");

  if (!app) throw new Error("No test_store app found");
  console.log("Test store app:", app.id);

  if (!appStoreApp) {
    const { data, error } = await createApp({
      client,
      path: { project_id: project.id },
      body: {
        name: APP_STORE_APP_NAME,
        type: "app_store",
        app_store: { bundle_id: APP_STORE_BUNDLE_ID },
      },
    });
    if (error) throw new Error("Failed to create App Store app");
    appStoreApp = data;
    console.log("Created App Store app:", appStoreApp.id);
  } else {
    console.log("App Store app:", appStoreApp.id);
  }

  if (!playStoreApp) {
    const { data, error } = await createApp({
      client,
      path: { project_id: project.id },
      body: {
        name: PLAY_STORE_APP_NAME,
        type: "play_store",
        play_store: { package_name: PLAY_STORE_PACKAGE_NAME },
      },
    });
    if (error) throw new Error("Failed to create Play Store app");
    playStoreApp = data;
    console.log("Created Play Store app:", playStoreApp.id);
  } else {
    console.log("Play Store app:", playStoreApp.id);
  }

  const { data: existingProducts, error: listProductsError } = await listProducts({
    client,
    path: { project_id: project.id },
    query: { limit: 100 },
  });
  if (listProductsError) throw new Error("Failed to list products");

  const ensureProductForApp = async (
    targetApp: App,
    label: string,
    plan: PlanDef,
    productIdentifier: string,
    isTestStore: boolean,
  ): Promise<Product> => {
    const existingProduct = existingProducts.items?.find(
      (p) => p.store_identifier === productIdentifier && p.app_id === targetApp.id,
    );
    if (existingProduct) {
      console.log(label + " " + plan.identifier + " product already exists:", existingProduct.id);
      return existingProduct;
    }
    const body: CreateProductData["body"] = {
      store_identifier: productIdentifier,
      app_id: targetApp.id,
      type: "subscription",
      display_name: plan.displayName + " (" + label + ")",
    };
    if (isTestStore) {
      body.subscription = { duration: plan.duration };
      body.title = PRODUCT_USER_FACING_TITLE;
    }
    const { data, error } = await createProduct({
      client,
      path: { project_id: project.id },
      body,
    });
    if (error) throw new Error("Failed to create " + label + " " + plan.identifier + " product");
    console.log("Created " + label + " " + plan.identifier + " product:", data.id);
    return data;
  };

  const productsByPlan: Record<string, { test: Product; app: Product; play: Product }> = {};
  for (const plan of PLANS) {
    const testStoreProduct = await ensureProductForApp(app, "Test Store", plan, plan.identifier, true);
    const appStoreProduct = await ensureProductForApp(appStoreApp, "App Store", plan, plan.identifier, false);
    const playStoreProduct = await ensureProductForApp(
      playStoreApp,
      "Play Store",
      plan,
      plan.playIdentifier,
      false,
    );
    productsByPlan[plan.identifier] = {
      test: testStoreProduct,
      app: appStoreProduct,
      play: playStoreProduct,
    };

    console.log("Adding test store prices for:", testStoreProduct.id);
    const { error: priceError } = await client.post<TestStorePricesResponse>({
      url: "/projects/{project_id}/products/{product_id}/test_store_prices",
      path: { project_id: project.id, product_id: testStoreProduct.id },
      body: { prices: plan.prices },
    });
    if (priceError) {
      if (
        priceError &&
        typeof priceError === "object" &&
        "type" in priceError &&
        priceError["type"] === "resource_already_exists"
      ) {
        console.log("Test store prices already exist for", plan.identifier);
      } else {
        throw new Error("Failed to add test store prices for " + plan.identifier);
      }
    } else {
      console.log("Set test store prices for", plan.identifier);
    }
  }

  const allProductIds = Object.values(productsByPlan).flatMap((p) => [p.test.id, p.app.id, p.play.id]);

  let entitlement: Entitlement;
  const { data: existingEntitlements, error: listEntError } = await listEntitlements({
    client,
    path: { project_id: project.id },
    query: { limit: 20 },
  });
  if (listEntError) throw new Error("Failed to list entitlements");
  const existingEntitlement = existingEntitlements.items?.find(
    (e) => e.lookup_key === ENTITLEMENT_IDENTIFIER,
  );
  if (existingEntitlement) {
    console.log("Entitlement exists:", existingEntitlement.id);
    entitlement = existingEntitlement;
  } else {
    const { data, error } = await createEntitlement({
      client,
      path: { project_id: project.id },
      body: { lookup_key: ENTITLEMENT_IDENTIFIER, display_name: ENTITLEMENT_DISPLAY_NAME },
    });
    if (error) throw new Error("Failed to create entitlement");
    entitlement = data;
    console.log("Created entitlement:", entitlement.id);
  }

  const { error: attachEntError } = await attachProductsToEntitlement({
    client,
    path: { project_id: project.id, entitlement_id: entitlement.id },
    body: {
      product_ids: allProductIds,
    },
  });
  if (attachEntError) {
    if (attachEntError.type === "unprocessable_entity_error") {
      console.log("Products already attached to entitlement");
    } else {
      throw new Error("Failed to attach products to entitlement");
    }
  } else {
    console.log("Attached products to entitlement");
  }

  let offering: Offering;
  const { data: existingOfferings, error: listOffError } = await listOfferings({
    client,
    path: { project_id: project.id },
    query: { limit: 20 },
  });
  if (listOffError) throw new Error("Failed to list offerings");
  const existingOffering = existingOfferings.items?.find(
    (o) => o.lookup_key === OFFERING_IDENTIFIER,
  );
  if (existingOffering) {
    console.log("Offering exists:", existingOffering.id);
    offering = existingOffering;
  } else {
    const { data, error } = await createOffering({
      client,
      path: { project_id: project.id },
      body: { lookup_key: OFFERING_IDENTIFIER, display_name: OFFERING_DISPLAY_NAME },
    });
    if (error) throw new Error("Failed to create offering");
    offering = data;
    console.log("Created offering:", offering.id);
  }

  if (!offering.is_current) {
    const { error } = await updateOffering({
      client,
      path: { project_id: project.id, offering_id: offering.id },
      body: { is_current: true },
    });
    if (error) throw new Error("Failed to set offering as current");
    console.log("Set offering as current");
  }

  const { data: existingPackages, error: listPkgError } = await listPackages({
    client,
    path: { project_id: project.id, offering_id: offering.id },
    query: { limit: 20 },
  });
  if (listPkgError) throw new Error("Failed to list packages");

  for (const plan of PLANS) {
    const products = productsByPlan[plan.identifier];
    let pkg: Package;
    const existingPackage = existingPackages.items?.find(
      (p) => p.lookup_key === plan.packageIdentifier,
    );
    if (existingPackage) {
      console.log("Package exists:", existingPackage.id);
      pkg = existingPackage;
    } else {
      const { data, error } = await createPackages({
        client,
        path: { project_id: project.id, offering_id: offering.id },
        body: { lookup_key: plan.packageIdentifier, display_name: plan.packageDisplayName },
      });
      if (error) throw new Error("Failed to create package " + plan.packageIdentifier);
      pkg = data;
      console.log("Created package:", pkg.id);
    }

    const { error: attachPkgError } = await attachProductsToPackage({
      client,
      path: { project_id: project.id, package_id: pkg.id },
      body: {
        products: [
          { product_id: products.test.id, eligibility_criteria: "all" },
          { product_id: products.app.id, eligibility_criteria: "all" },
          { product_id: products.play.id, eligibility_criteria: "all" },
        ],
      },
    });
    if (attachPkgError) {
      if (
        attachPkgError.type === "unprocessable_entity_error" &&
        attachPkgError.message?.includes("Cannot attach product")
      ) {
        console.log("Skipping package attach: incompatible product already present");
      } else {
        throw new Error("Failed to attach products to package " + plan.packageIdentifier);
      }
    } else {
      console.log("Attached products to package", plan.packageIdentifier);
    }
  }

  const { data: testStoreApiKeys } = await listAppPublicApiKeys({
    client,
    path: { project_id: project.id, app_id: app.id },
  });
  const { data: appStoreApiKeys } = await listAppPublicApiKeys({
    client,
    path: { project_id: project.id, app_id: appStoreApp.id },
  });
  const { data: playStoreApiKeys } = await listAppPublicApiKeys({
    client,
    path: { project_id: project.id, app_id: playStoreApp.id },
  });

  console.log("\n====================");
  console.log("RevenueCat setup complete!");
  console.log("Project ID:", project.id);
  console.log("Test Store App ID:", app.id);
  console.log("App Store App ID:", appStoreApp.id);
  console.log("Play Store App ID:", playStoreApp.id);
  console.log("Entitlement Identifier:", ENTITLEMENT_IDENTIFIER);
  console.log("Public API Keys - Test Store:", testStoreApiKeys?.items.map((k) => k.key).join(", "));
  console.log("Public API Keys - App Store:", appStoreApiKeys?.items.map((k) => k.key).join(", "));
  console.log("Public API Keys - Play Store:", playStoreApiKeys?.items.map((k) => k.key).join(", "));
  console.log("====================\n");
  console.log("Set these env vars (use the secrets skill):");
  console.log("  EXPO_PUBLIC_REVENUECAT_TEST_API_KEY");
  console.log("  EXPO_PUBLIC_REVENUECAT_IOS_API_KEY");
  console.log("  EXPO_PUBLIC_REVENUECAT_ANDROID_API_KEY");
  console.log("  REVENUECAT_PROJECT_ID");
  console.log("  REVENUECAT_TEST_STORE_APP_ID");
  console.log("  REVENUECAT_APPLE_APP_STORE_APP_ID");
  console.log("  REVENUECAT_GOOGLE_PLAY_STORE_APP_ID");
  console.log("  REVENUECAT_WEBHOOK_AUTH (any random secret; mirror it in RevenueCat dashboard)");
}

seedRevenueCat().catch((err) => {
  console.error(err);
  process.exit(1);
});

import { ConfigContext, ExpoConfig } from "@expo/config";

const APP_PACKAGE = "com.fouinard.cppocket";

function getPackage() {
  switch (process.env.APP_VARIANT) {
    case "production":
      return APP_PACKAGE;
    case "beta":
      return APP_PACKAGE + ".beta";
    default:
      return APP_PACKAGE + ".dev";
  }
}

function getAppName(config: Partial<ExpoConfig>) {
  switch (process.env.APP_VARIANT) {
    case "production":
      return config.name;
    case "beta":
      return config.name + " (beta)";
    default:
      return config.name + " (dev)";
  }
}

export default ({ config }: ConfigContext): ExpoConfig => ({
  ...config,
  name: getAppName(config),
  android: {
    ...config.android,
    package: getPackage()
  }
}) as ExpoConfig;
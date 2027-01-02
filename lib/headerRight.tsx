import type { ReactElement } from "react";
import { Platform } from "react-native";

/**
 * ヘッダー右にカスタム要素を表示する Stack.Screen の options を返す。
 *
 * - iOS: iOS 26 の Liquid Glass の背景を出さず、Expo 54 までの見た目を維持するため
 *   `unstable_headerRightItems` を使う
 * - Android: react-native-screens が `unstable_headerRightItems` に未対応で
 *   何も表示されないため、`headerRight` を使う
 */
export const headerRightOptions = (element: ReactElement) =>
  Platform.OS === "ios"
    ? {
        unstable_headerRightItems: () => [
          {
            type: "custom" as const,
            hidesSharedBackground: true,
            element,
          },
        ],
      }
    : {
        headerRight: () => element,
      };

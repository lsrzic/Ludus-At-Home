import { CommonActions } from '@react-navigation/native';

export type TabRoute = '/home' | '/generate' | '/progress';

const ROUTE_TO_SCREEN: Record<TabRoute, string> = {
  '/home': 'home',
  '/generate': 'generate',
  '/progress': 'progress',
};

type Dispatcher = { dispatch: (action: any) => void };

export function navigateToTabRoot(navigation: Dispatcher, route: TabRoute) {
  const screen = ROUTE_TO_SCREEN[route];
  navigation.dispatch(
    CommonActions.reset({
      index: 0,
      routes: [{ name: screen }],
    }),
  );
}

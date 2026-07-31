import { registerRootComponent } from 'expo';
import TrackPlayer from 'react-native-track-player';

import App from './App';
import PlaybackService from './src/services/playbackService';

// registerRootComponent calls AppRegistry.registerComponent('main', () => App)
// and handles the Expo Go vs. standalone-build root wiring for you.
registerRootComponent(App);

// Must be registered exactly once, outside of any component lifecycle, so
// the OS can wake this handler even if the app's JS is otherwise suspended.
TrackPlayer.registerPlaybackService(() => PlaybackService);
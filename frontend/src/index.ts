// The one script the integration serves: the panel (loaded as the panel's module), and the cards and dashboard strategy
// (loaded on every Home Assistant page). Each element is defined once, whichever way the file arrives first.
import './ui/panel';
import { registerCards } from './ui/cards';
import { registerStrategy } from './ui/strategy';

registerCards();
registerStrategy();

# Blood Equinox

An original 2D arcade fighting game that runs in the browser. No install, no build step.

- 19 fighters, a two-sided final boss and a secret character, each with a story and an ending
- 21 home arenas, each with its own finisher
- A tower to climb, a country to fly across, versus, two-player, training and a survival gauntlet
- A fighter creator, bonus games, button codes and plenty of secrets

## Play

Open the game's page from the link in this repository's About box, or run it locally:

```
python3 -m http.server
```

Then open http://localhost:8000

## Controls

| | Player one | Player two | Controller |
|---|---|---|---|
| Move | W A S D | Arrows | Stick or D-pad |
| Light, medium, heavy punch | U, I, O | Numpad 7, 8, 9 | X, Y, RB |
| Light, medium, heavy kick | J, K, L | Numpad 4, 5, 6 | A, B, RT |
| Special | H | Numpad 1 | LB |
| Throw | Y | Numpad 2 | LT |
| Super | Space | Numpad 0 | Press a stick |

Touch controls appear on phones. Every button, including the touch layout, can be changed under Buttons.

The characters, art, music and story are original to this game. It contains cartoon violence and blood, which can be turned off in Options.

## Online

Ranked and quick fights, challenges, friends and a leaderboard, with rollback netcode. Players connect directly to each other through [PeerJS](https://peerjs.com) (MIT, in `js/peerjs.min.js`) and its free public matchmaking server. Results are signed by both players. There is no game server.

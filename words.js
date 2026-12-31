// Word packs. Each line is "Word|clue"; the clue is what the imposter may see.
// Clues are deliberately loose: helpful enough to bluff with, too vague to give the word away.
const PACKS = [
{ id:'home', name:'Around the house', blurb:'Things within ten steps of the sofa', words:`
Toaster|Morning
Doormat|Welcome
Bunk bed|Climb
Dishwasher|Noise
Remote control|Lost
Curtains|Privacy
Laundry basket|Pile
Ironing board|Flat
Smoke alarm|Panic
Bathtub|Relax
Junk drawer|Random
Spare key|Hidden
Pillowcase|Soft
Light bulb|Idea
Staircase|Steps
Houseplant|Guilt
Corkscrew|Twist
Mirror|Face
Extension lead|Reach
Fridge magnet|Souvenir
Doorbell|Visitor
Wardrobe|Choice
Hoover|Dust
Tea towel|Damp
Scented candle|Mood
Attic|Forgotten
Plunger|Emergency
Alarm clock|Hate
Measuring tape|Length
Sofa bed|Guests` },
{ id:'food', name:'Eat and drink', blurb:'Snacks, meals and things you regret at 2am', words:`
Pancakes|Stack
Guacamole|Green
Lasagne|Layers
Espresso|Tiny
Popcorn|Loud
Garlic bread|Breath
Ramen|Slurp
Pineapple pizza|Argument
Oysters|Slippery
Birthday cake|Wish
Fortune cookie|Message
Hot sauce|Dare
Cheese fondue|Dip
Smoothie|Blend
Burrito|Wrapped
Croissant|Flaky
Bubble tea|Chewy
Pickles|Sour
Candyfloss|Cloud
Fish and chips|Seaside
Marshmallow|Fire
Tap water|Free
Leftovers|Tomorrow
Pomegranate|Messy
Ice cubes|Melt
Peanut butter|Sticky
Sushi|Roll
Soufflé|Collapse
Gravy|Pour
Jelly|Wobble` },
{ id:'animals', name:'Animal kingdom', blurb:'Fur, feathers, fins and bad attitudes', words:`
Penguin|Waddle
Octopus|Arms
Hedgehog|Prickly
Flamingo|Balance
Sloth|Monday
Peacock|Show-off
Raccoon|Bins
Giraffe|View
Hamster|Wheel
Jellyfish|Sting
Owl|Wise
Chameleon|Blend in
Kangaroo|Pocket
Mosquito|Annoying
Wolf|Pack
Goldfish|Memory
Camel|Thirst
Skunk|Smell
Beaver|Builder
Bat|Upside down
Shark|Fin
Snail|Slow
Parrot|Repeat
Cow|Field
Swan|Elegant
Otter|Holding hands
Crocodile|Smile
Squirrel|Saving
Panda|Diet
Platypus|Confusing` },
{ id:'jobs', name:'Day jobs', blurb:'Everyone claims to be good at theirs', words:`
Lifeguard|Whistle
Dentist|Nervous
Pilot|Announcement
Tattoo artist|Permanent
Librarian|Quiet
Magician|Sleeve
Plumber|Pressure
Judge|Decision
Beekeeper|Suit
Estate agent|Exaggerate
Barista|Name
Firefighter|Pole
Wedding planner|Stress
Hairdresser|Chat
Referee|Unpopular
Undertaker|Final
Spy|Secret
Teacher|Holidays
Astronomer|Night
Locksmith|Stuck
Chef|Shouting
Traffic warden|Ticket
Stunt double|Pain
Babysitter|Bedtime
Farmer|Early
Accountant|Numbers
Sculptor|Chisel
Taxi driver|Opinions
Surgeon|Steady
Weather presenter|Guess` },
{ id:'places', name:'Out and about', blurb:'Places you have been, or were banned from', words:`
Airport|Waiting
Museum|Don't touch
Car park|Levels
Ice rink|Bruise
Casino|Luck
Launderette|Spin
Lighthouse|Lonely
Waiting room|Magazines
Aquarium|Glass
Petrol station|Fill
Cemetery|Rest
Theme park|Queue
Campsite|Damp
Sauna|Sweat
Nightclub|Bouncer
Treehouse|Childhood
Hospital|Corridor
Library|Shelves
Bowling alley|Shoes
Lift|Awkward
Farmers' market|Fresh
Motorway services|Break
Zoo|Enclosure
Embassy|Papers
Swimming pool|Lanes
Police station|Questions
Rooftop bar|View
Garden centre|Weekend
Karaoke bar|Courage
Haunted house|Scream` },
{ id:'world', name:'Round the world', blurb:'Countries, cities and famous landmarks', words:`
Eiffel Tower|Romance
Egypt|Ancient
Venice|Boats
Great Wall of China|Long
Iceland|Hot and cold
Las Vegas|Lights
Mount Everest|Peak
Tokyo|Crossing
Amazon rainforest|Humid
Australia|Dangerous
Stonehenge|Circle
Niagara Falls|Mist
Sahara Desert|Dry
Thailand|Beaches
Big Ben|Time
Hollywood sign|Letters
Switzerland|Neutral
Bermuda Triangle|Mystery
Jamaica|Relaxed
Antarctica|Empty
Leaning Tower of Pisa|Pose
Brazil|Carnival
Dubai|Tall
Hawaii|Garland
Loch Ness|Rumour
Grand Canyon|Deep
Amsterdam|Bicycle
Taj Mahal|Marble
New York|Awake
Transylvania|Fangs` },
{ id:'sport', name:'Sports day', blurb:'For people who shout at screens', words:`
Penalty shootout|Nerves
Slam dunk|Hang
Marathon|Wall
Golf|Whisper
Sumo wrestling|Push
Boxing|Bell
Surfing|Balance
Hurdles|Jump
Formula One|Laps
Touchdown|Dance
Archery|Aim
Snooker|Chalk
Synchronised swimming|Together
Ice hockey|Fight
Tennis|Grunt
Bobsleigh|Tight
Yellow card|Warning
Relay race|Drop
Skydiving|Trust
Darts|Pub
Home run|Gone
Fencing|Mask
Gymnastics|Bend
Half-time|Oranges
Quarterback|Leader
Trampolining|Up
Offside|Confusing
Rock climbing|Grip
Olympic torch|Carry
Three-pointer|Distance` },
{ id:'film', name:'Film night', blurb:'Classics, blockbusters and guilty pleasures', words:`
Titanic|Door
Jurassic Park|Escape
The Matrix|Choice
Jaws|Music
Frozen|Sisters
Finding Nemo|Lost
The Lion King|Family
Star Wars|Father
Home Alone|Traps
Toy Story|Alive
Shrek|Layers
Harry Potter|School
Ghostbusters|Call
Rocky|Stairs
Back to the Future|Car
Mean Girls|Lunch
Inception|Sleep
King Kong|Climb
The Godfather|Offer
Barbie|Pink
Avatar|Blue
Gladiator|Crowd
Grease|Summer
Psycho|Shower
Elf|Festive
Ratatouille|Kitchen
Forrest Gump|Running
Pirates of the Caribbean|Compass
Top Gun|Sunglasses
The Hunger Games|Volunteer` },
{ id:'tv', name:'Box sets', blurb:'Just one more episode, honestly', words:`
Friends|Sofa
Breaking Bad|Chemistry
Game of Thrones|Winter
The Office|Paper
Stranger Things|Bikes
Squid Game|Childhood
The Simpsons|Yellow
Doctor Who|Box
Sherlock|Clues
The Crown|Duty
Peaky Blinders|Caps
Love Island|Villa
Black Mirror|Screens
Bridgerton|Gossip
Survivor|Vote
Pokémon|Collect
SpongeBob|Underwater
Grey's Anatomy|Drama
The Walking Dead|Slow
Scooby-Doo|Unmask
Wednesday|Gloomy
Top Gear|Speed
Bake Off|Tent
The Traitors|Cloak
Succession|Siblings
Sesame Street|Puppets
The Sopranos|Therapy
Seinfeld|Nothing
MasterChef|Pressure
Ted Lasso|Optimism` },
{ id:'music', name:'Turn it up', blurb:'Artists, instruments and gig life', words:`
Taylor Swift|Eras
Drum kit|Neighbours
Beyoncé|Queen
Bagpipes|Loud
Elvis Presley|Hips
Mosh pit|Elbows
Freddie Mercury|Stage
Violin|Tiny
Encore|More
Headphones|Ignore
The Beatles|Four
DJ|Buttons
Eminem|Fast
Triangle|Simple
Opera|Glass
Boy band|Matching
Rihanna|Umbrella
Vinyl record|Vintage
Earworm|Stuck
Choir|Robes
Adele|Crying
Air guitar|Invisible
Festival|Mud
Bob Marley|Peace
Harmonica|Pocket
Michael Jackson|Glove
Backing dancer|Behind
Karaoke|Brave
Saxophone|Smooth
Autotune|Fix` },
{ id:'games', name:'Player one', blurb:'Consoles, boards and flipped tables', words:`
Tetris|Fit
Monopoly|Greed
Minecraft|Blocks
Chess|Think
Mario Kart|Betrayal
Jenga|Careful
Final boss|Last
The Sims|Control
Hide and seek|Counting
Pac-Man|Chase
Poker|Face
Fortnite|Drop
Scrabble|Tiles
Lag|Excuse
Cheat code|Unfair
Twister|Tangled
Zelda|Quest
Rock paper scissors|Three
Loot box|Gamble
Dungeons & Dragons|Dice
Speedrun|Quick
Among Us|Suspicious
Snakes and ladders|Up and down
Joystick|Grip
Grand Theft Auto|Crime
Charades|Silent
Respawn|Again
Uno|Colours
Side quest|Distraction
Solitaire|Alone` },
{ id:'online', name:'Extremely online', blurb:'Screen time: we do not discuss it', words:`
Selfie|Angle
Group chat|Muted
Influencer|Discount
Password|Forgot
Dating app|Swipe
Meme|Share
Screenshot|Evidence
Autocorrect|Blame
Podcast|Two people
Unboxing|Reveal
Read receipt|Ignored
Spam email|Prince
Low battery|Fear
Filter|Fake
Video call|Frozen
Clickbait|Shocking
Ghosting|Silence
Hashtag|Symbol
Voice note|Long
Wi-Fi|Connection
Livestream|Now
Typing bubble|Suspense
Chatbot|Polite
Doomscrolling|Thumb
Notification|Red
Incognito mode|Secret
Emoji|Tiny
Going viral|Overnight
Terms and conditions|Agree
Online review|Stars` },
{ id:'school', name:'School days', blurb:'Homework eaten, detention served', words:`
Detention|Late
Homework|Dog
Packed lunch|Swap
Assembly|Cross-legged
Whiteboard|Squeak
School bus|Back row
Calculator|Upside down
Substitute teacher|Chaos
Science fair|Volcano
Prom|Limo
Spelling test|Letters
Playground|Swings
Uniform|Same
Glue stick|Lid
Exam|Silence
Lost property|Single
Class clown|Laugh
Report card|Parents
Field trip|Coach
Highlighter|Bright
Dodgeball|Last picked
Yearbook|Signature
Fire drill|Line up
Pencil case|Zip
Parents' evening|Truth
Compass|Point
Recorder|Awful
Head teacher|Office
Graduation|Throw
Nap time|Mat` },
{ id:'life', name:'Awkward moments', blurb:'Social situations nobody trained for', words:`
Small talk|Weather
First date|Nerves
Hangover|Water
In-laws|Polite
Splitting the bill|Maths
Blind date|Surprise
Job interview|Weakness
Awkward hug|Timing
Surprise party|Dark
Moving house|Boxes
Best man speech|Embarrassing
Housemate|Dishes
Baby shower|Guessing
Forgetting a name|Mate
Queue jumper|Outrage
Gym membership|January
Secret Santa|Budget
Parallel parking|Audience
Waving at a stranger|Mistake
Reply all|Regret
Wedding dance|Practice
New haircut|Pretend
Dinner party|Wine
School reunion|Compare
Neighbour|Fence
Overslept|Rush
White lie|Kind
Unwanted gift|Smile
Handshake|Firm
Road trip|Snacks` },
{ id:'brands', name:'Name brands', blurb:'You have definitely got one at home', words:`
Lego|Ouch
IKEA|Arrows
McDonald's|Arches
Nike|Tick
Coca-Cola|Recipe
Netflix|Sofa
Apple|Bite
Ferrari|Red
Starbucks|Misspelt
Rolex|Wrist
Crocs|Holes
Disney|Castle
Amazon|Boxes
Red Bull|Awake
Gucci|Expensive
Google|Answer
Tupperware|Lids
Nutella|Spoon
Post-it|Reminder
KFC|Fingers
Uber|Arriving
Tesla|Quiet
Spotify|Playlist
Pringles|Tube
Airbnb|Host
Levi's|Pockets
Duolingo|Threat
Adidas|Stripes
Heinz|Bottle
Velcro|Rip` },
{ id:'space', name:'Science lab', blurb:'Space, nature and things that go fizz', words:`
Black hole|Swallow
Volcano|Pressure
Gravity|Down
Dinosaur|Extinct
Microscope|Tiny
Solar eclipse|Glasses
DNA|Family
Magnet|Attract
Lightning|Flash
Robot|Take over
Fossil|Old
Moon landing|Small step
Telescope|Far
Skeleton|Inside
Quicksand|Slow
Rainbow|Promise
Vaccine|Arm
Tornado|Spin
Meteor|Wish
Time machine|Paradox
Thermometer|Rising
Electricity|Shock
Pluto|Demoted
Avalanche|Quiet
Bacteria|Everywhere
Cactus|Survive
Satellite|Signal
Earthquake|Shake
Oxygen|Need
Clone|Double` },
{ id:'tricky', name:'Tricky ones', blurb:'Abstract ideas for smug friend groups', words:`
Déjà vu|Again
Karma|Return
Jealousy|Green
Silence|Gold
Nostalgia|Past
Luck|Cross
Shadow|Follow
Gossip|Whisper
Revenge|Cold
Freedom|Open
Boredom|Ceiling
Echo|Repeat
Procrastination|Later
Infinity|Loop
Awkwardness|Tension
Sarcasm|Obviously
Coincidence|Odds
Homesick|Far
Ambition|Ladder
Superstition|Thirteen
Patience|Queue
Fame|Cameras
Dream|Strange
Bankruptcy|Empty
Compromise|Middle
Adrenaline|Rush
Tradition|Always
Imagination|Pretend
Hunger|Growl
Peer pressure|Everyone` },
{ id:'late', name:'After hours', blurb:'Grown-ups only. Cheeky, not explicit', adult:true, words:`
One-night stand|Shoes
Walk of shame|Sunrise
Strip poker|Socks
Skinny dipping|Cold
Tequila shot|Salt
Love bite|Scarf
Friends with benefits|Complicated
Drunk text|Morning
Handcuffs|Key
Hot tub|Bubbles
Stag do|Costume
Body shot|Dare
Lingerie|Lace
Ex|Mistake
Massage oil|Slippery
Truth or dare|Bottle
Mile-high club|Cramped
Chat-up line|Heaven
Silk sheets|Slide
Sugar daddy|Wallet
Pole dancing|Strength
Bed hair|Evidence
Dirty talk|Whisper
Crush|Blush
Last orders|Lights
Situationship|Undefined
Aphrodisiac|Oysters
Bedroom eyes|Look
Morning after|Coffee
Kiss and tell|Newspaper` },
].map(p => ({ ...p, words: p.words.trim().split('\n').map(l => { const [w, c] = l.split('|'); return { w, c }; }) }));

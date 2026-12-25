import { wordsOf, type WordSet } from './types'

export const en: WordSet = {
  id: 'en',
  name: 'English',
  words: wordsOf(`
    apple banana lemon cherry onion carrot potato pumpkin mushroom bread
    cheese butter honey pepper cookie pizza egg walnut peach melon
    dog cat horse cow sheep goat pig rabbit mouse fox
    wolf bear lion tiger elephant giraffe monkey camel deer squirrel
    eagle owl duck chicken penguin parrot swan snake turtle frog
    shark whale dolphin octopus crab bee butterfly spider ant snail
    tree flower rose cactus leaf grass forest mountain river lake
    beach island volcano desert cave cloud rainbow lightning snow moon
    house castle church bridge tower tent window door roof chimney
    stairs fence garden road tunnel lighthouse windmill barn fountain statue
    chair table bed pillow blanket carpet curtain mirror lamp candle
    clock key lock bell broom bucket basket bottle glass cup
    plate fork spoon knife kettle oven fridge soap towel toothbrush
    hammer nail saw ladder rope shovel scissors needle button zipper
    shirt jacket trousers skirt shoe sock glove hat scarf belt
    ring necklace crown umbrella wallet suitcase backpack watch glasses mask
    car bus train bicycle boat rocket helicopter tractor truck anchor
    guitar piano drum violin trumpet whistle camera radio telephone computer
    book pencil paper envelope stamp newspaper map flag balloon kite
    ball doll puzzle dice sword shield arrow helmet coin treasure
  `),
}

/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { Lesson } from './types';

export const LESSONS: Lesson[] = [
  {
    id: 'animals',
    title: 'Animais (Animals)',
    category: 'Animais',
    icon: '🐾',
    color: 'from-amber-400 to-orange-500',
    difficulty: 'Easy',
    description: 'Aprenda os nomes dos seus animais favoritos da floresta e da fazenda!',
    words: [
      {
        word: 'Dog',
        translation: 'Cachorro',
        pronunciation: '/dɔg/',
        example: 'The dog is happy and wags its tail.',
        exampleTranslation: 'O cachorro está feliz e abana o rabo.',
        image: '🐶'
      },
      {
        word: 'Cat',
        translation: 'Gato',
        pronunciation: '/kæt/',
        example: 'The cute cat sleeps on the soft sofa.',
        exampleTranslation: 'O gato fofo dorme no sofá macio.',
        image: '🐱'
      },
      {
        word: 'Lion',
        translation: 'Leão',
        pronunciation: '/ˈlaɪ.ən/',
        example: 'The lion is the strong king of the jungle.',
        exampleTranslation: 'O leão é o rei forte da selva.',
        image: '🦁'
      },
      {
        word: 'Monkey',
        translation: 'Macaco',
        pronunciation: '/ˈmʌŋ.ki/',
        example: 'The funny monkey loves to eat yellow bananas.',
        exampleTranslation: 'O macaco engraçado adora comer bananas amarelas.',
        image: '🐵'
      },
      {
        word: 'Bird',
        translation: 'Pássaro',
        pronunciation: '/bɜːd/',
        example: 'The colorful bird sings a beautiful song.',
        exampleTranslation: 'O pássaro colorido canta uma linda canção.',
        image: '🐦'
      },
      {
        word: 'Elephant',
        translation: 'Elefante',
        pronunciation: '/ˈel.ɪ.fənt/',
        example: 'The grey elephant is very big and friendly.',
        exampleTranslation: 'O elefante cinza é muito grande e amigável.',
        image: '🐘'
      }
    ]
  },
  {
    id: 'colors',
    title: 'Cores (Colors)',
    category: 'Cores',
    icon: '🎨',
    color: 'from-pink-400 to-purple-500',
    difficulty: 'Easy',
    description: 'Pinte o mundo com as cores mais brilhantes em inglês!',
    words: [
      {
        word: 'Red',
        translation: 'Vermelho',
        pronunciation: '/red/',
        example: 'The sweet strawberry is bright red.',
        exampleTranslation: 'O morango doce é vermelho brilhante.',
        image: '🍓'
      },
      {
        word: 'Blue',
        translation: 'Azul',
        pronunciation: '/bluː/',
        example: 'The high sky is beautiful and blue.',
        exampleTranslation: 'O céu alto é lindo e azul.',
        image: '🌌'
      },
      {
        word: 'Green',
        translation: 'Verde',
        pronunciation: '/ɡriːn/',
        example: 'The soft grass in the park is fresh green.',
        exampleTranslation: 'A grama macia do parque é verde fresca.',
        image: '🌱'
      },
      {
        word: 'Yellow',
        translation: 'Amarelo',
        pronunciation: '/ˈjel.əʊ/',
        example: 'The happy sun shines warm and yellow.',
        exampleTranslation: 'O sol feliz brilha quente e amarelo.',
        image: '☀️'
      },
      {
        word: 'Orange',
        translation: 'Laranja',
        pronunciation: '/ˈɒr.ɪndʒ/',
        example: 'The delicious orange is a sweet orange fruit.',
        exampleTranslation: 'A laranja deliciosa é uma fruta doce e laranja.',
        image: '🍊'
      },
      {
        word: 'Purple',
        translation: 'Roxo',
        pronunciation: '/ˈpɜː.pəl/',
        example: 'These juicy grapes are tasty and purple.',
        exampleTranslation: 'Essas uvas suculentas são saborosas e roxas.',
        image: '🍇'
      }
    ]
  },
  {
    id: 'numbers',
    title: 'Números (Numbers)',
    category: 'Números',
    icon: '🔢',
    color: 'from-cyan-400 to-blue-500',
    difficulty: 'Easy',
    description: 'Vamos aprender a contar de um a dez cantando e jogando!',
    words: [
      {
        word: 'One',
        translation: 'Um',
        pronunciation: '/wʌn/',
        example: 'I have one big red apple for snack.',
        exampleTranslation: 'Eu tenho uma maçã vermelha grande para o lanche.',
        image: '🍎'
      },
      {
        word: 'Two',
        translation: 'Dois',
        pronunciation: '/tuː/',
        example: 'The little bird has two strong wings.',
        exampleTranslation: 'O passarinho tem duas asas fortes.',
        image: '🕊️'
      },
      {
        word: 'Three',
        translation: 'Três',
        pronunciation: '/θriː/',
        example: 'Three shiny stars are bright in the dark sky.',
        exampleTranslation: 'Três estrelas brilhantes estão claras no céu escuro.',
        image: '⭐'
      },
      {
        word: 'Four',
        translation: 'Quatro',
        pronunciation: '/fɔː(r)/',
        example: 'A fast car has four round wheels.',
        exampleTranslation: 'Um carro rápido tem quatro rodas redondas.',
        image: '🚗'
      },
      {
        word: 'Five',
        translation: 'Cinco',
        pronunciation: '/faɪv/',
        example: 'I have five little fingers on my happy hand.',
        exampleTranslation: 'Eu tenho cinco dedinhos na minha mão feliz.',
        image: '✋'
      },
      {
        word: 'Ten',
        translation: 'Dez',
        pronunciation: '/ten/',
        example: 'We have ten little toes on our dancing feet.',
        exampleTranslation: 'Nós temos dez dedinhos nos nossos pés dançantes.',
        image: '👣'
      }
    ]
  },
  {
    id: 'family',
    title: 'Família (Family)',
    category: 'Família',
    icon: '👨‍👩‍👧‍👦',
    color: 'from-emerald-400 to-teal-500',
    difficulty: 'Medium',
    description: 'Conheça os membros da família mais amorosa e unida!',
    words: [
      {
        word: 'Mother',
        translation: 'Mãe',
        pronunciation: '/ˈmʌð.ər/',
        example: 'My mother reads me a sweet bedtime story.',
        exampleTranslation: 'Minha mãe me lê uma história doce para dormir.',
        image: '👩'
      },
      {
        word: 'Father',
        translation: 'Pai',
        pronunciation: '/ˈfɑː.ðər/',
        example: 'My father plays funny soccer games with me.',
        exampleTranslation: 'Meu pai joga partidas de futebol divertidas comigo.',
        image: '👨'
      },
      {
        word: 'Brother',
        translation: 'Irmão',
        pronunciation: '/ˈbrʌð.ər/',
        example: 'My brother shares his favorite toys with me.',
        exampleTranslation: 'Meu irmão compartilha seus brinquedos favoritos comigo.',
        image: '👦'
      },
      {
        word: 'Sister',
        translation: 'Irmã',
        pronunciation: '/ˈsɪs.tər/',
        example: 'My sister sings beautiful nursery rhymes.',
        exampleTranslation: 'Minha irmã canta lindas cantigas de ninar.',
        image: '👧'
      },
      {
        word: 'Baby',
        translation: 'Bebê',
        pronunciation: '/ˈbeɪ.bi/',
        example: 'The tiny baby giggles and plays with blocks.',
        exampleTranslation: 'O bebê pequenininho dá risada e brinca com blocos.',
        image: '👶'
      }
    ]
  },
  {
    id: 'food',
    title: 'Comida (Food & Drinks)',
    category: 'Alimentos',
    icon: '🍕',
    color: 'from-red-400 to-rose-500',
    difficulty: 'Medium',
    description: 'Aprenda os nomes das comidas e bebidas mais gostosas e saudáveis!',
    words: [
      {
        word: 'Apple',
        translation: 'Maçã',
        pronunciation: '/ˈæp.əl/',
        example: 'This red apple is sweet and very crunchy.',
        exampleTranslation: 'Esta maçã vermelha é doce e bem crocante.',
        image: '🍎'
      },
      {
        word: 'Water',
        translation: 'Água',
        pronunciation: '/ˈwɔː.tər/',
        example: 'I drink cool water when I feel thirsty.',
        exampleTranslation: 'Eu bebo água fresca quando sinto sede.',
        image: '💧'
      },
      {
        word: 'Milk',
        translation: 'Leite',
        pronunciation: '/mɪlk/',
        example: 'White milk makes my bones grow very strong.',
        exampleTranslation: 'O leite branco faz meus ossos crescerem bem fortes.',
        image: '🥛'
      },
      {
        word: 'Bread',
        translation: 'Pão',
        pronunciation: '/bred/',
        example: 'Warm bread with butter is perfect for breakfast.',
        exampleTranslation: 'Pão quentinho com manteiga é perfeito para o café da manhã.',
        image: '🍞'
      },
      {
        word: 'Cheese',
        translation: 'Queijo',
        pronunciation: '/tʃiːz/',
        example: 'Yellow cheese is delicious inside my sandwich.',
        exampleTranslation: 'O queijo amarelo é delicioso dentro do meu sanduíche.',
        image: '🧀'
      }
    ]
  },
  {
    id: 'school',
    title: 'Escola (School)',
    category: 'Escola',
    icon: '🎒',
    color: 'from-violet-400 to-indigo-500',
    difficulty: 'Medium',
    description: 'Descubra os nomes das coisas divertidas que você usa na sua escola!',
    words: [
      {
        word: 'Book',
        translation: 'Livro',
        pronunciation: '/bʊk/',
        example: 'I read an adventure book with bright pictures.',
        exampleTranslation: 'Eu leio um livro de aventura com imagens brilhantes.',
        image: '📚'
      },
      {
        word: 'Pencil',
        translation: 'Lápis',
        pronunciation: '/ˈpen.səl/',
        example: 'I draw a happy sun with my sharp pencil.',
        exampleTranslation: 'Eu desenho um sol feliz com meu lápis apontado.',
        image: '✏️'
      },
      {
        word: 'Teacher',
        translation: 'Professor(a)',
        pronunciation: '/ˈtiː.tʃər/',
        example: 'Our kind teacher teaches us helpful English words.',
        exampleTranslation: 'Nossa professora gentil nos ensina palavras úteis em inglês.',
        image: '👩‍🏫'
      },
      {
        word: 'School',
        translation: 'Escola',
        pronunciation: '/skuːl/',
        example: 'I ride the big bus to go to school.',
        exampleTranslation: 'Eu pego o ônibus grande para ir à escola.',
        image: '🏫'
      },
      {
        word: 'Desk',
        translation: 'Carteira/Escrivaninha',
        pronunciation: '/desk/',
        example: 'I sit nicely at my classroom desk to write.',
        exampleTranslation: 'Eu me sento direitinho na minha carteira da sala de aula para escrever.',
        image: '🪑'
      }
    ]
  }
];

export const AVATARS = [
  { id: 'robot', name: 'Robô Kiddie', icon: '🤖', description: 'Um robô amigável feito de engrenagens e luzes piscantes!' },
  { id: 'kitty', name: 'Gatinha Mimi', icon: '🐱', description: 'Uma gatinha sorridente que adora histórias engraçadas.' },
  { id: 'teddy', name: 'Ursinho Billy', icon: '🧸', description: 'Um urso de pelúcia fofinho que adora dar abraços apertados.' },
  { id: 'unicorn', name: 'Unicórnio Estrela', icon: '🦄', description: 'Um unicórnio mágico com crina colorida e um chifre brilhoso!' },
  { id: 'dino', name: 'Dinossauro Rex', icon: '🦖', description: 'Um dinossauro brincalhão que dá risadinhas alegres.' },
];

export const LEVEL_UP_XP = 100;

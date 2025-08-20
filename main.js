import './style.scss'

import {modalVideo, openModal} from './public/components/modal'
import qviz from './public/components/qviz'
import { register } from 'swiper/element/bundle';
import maskPhone from './public/components/maskPhone';
import video from './public/components/video';

register();
openModal()
document.addEventListener("DOMContentLoaded", qviz);
maskPhone()
modalVideo()
video()
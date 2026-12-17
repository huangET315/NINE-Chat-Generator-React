import { useState } from 'react'
import './App.css'

import Chat from './components/Chat/Chat'
import ControlButtonGroup from './components/Setting/ControlButtonGroup'
import Command from './components/Command/Command'

import * as storage from './localStorage'

import I18nContextProvider from './contexts/I18nContextProvider'
import IDBContextProvider from './contexts/IDBContextProvider'
import ChatControllerProvider from './contexts/ChatControllerContextProvider'


export default function App() {
	const [fontSize, setFontSize] = useState(storage.fontSize.get())

	function setFontSizeWrapper(size) {
		storage.fontSize.set(size)
		setFontSize(size)
	}

	return (
		<I18nContextProvider>
			<IDBContextProvider>
				<ChatControllerProvider>

					<Chat fontSize={fontSize} />
					<ControlButtonGroup fontSize={{fontSize, setFontSize: setFontSizeWrapper}} />
					<Command />

				</ChatControllerProvider>
			</IDBContextProvider>
		</I18nContextProvider>
	)
}


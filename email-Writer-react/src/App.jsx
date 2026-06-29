import { useState } from 'react'
import reactLogo from './assets/react.svg'
import viteLogo from './assets/vite.svg'
import heroImg from './assets/hero.png'
import axios from 'axios';
import './App.css'
import {
  Box,
  Button,
  CircularProgress,
  Container,
  FormControl,
  InputLabel,
  MenuItem,
  Select,
  TextField,
  Typography,
  Alert
} from "@mui/material";

function App() {
  const [emailcontent,setEmailcontent] = useState('');
  const [tone,setTone]=useState('');
  const [generatedReply,setgeneratedreply]=useState('');
  const [loading,setloading]=useState('');
  const [error,setError]=useState('');

  const handleSubmit =async()=>{
    setloading(true);
    setError('');
    try{

      const response= await axios.post("http://localhost:8080/api/email/generate",{
        emailcontent,tone});
        setgeneratedreply(typeof response.data === 'string' ?
            response.data : JSON.stringify(response.data));
    }

    catch(error){
      setError('Failed to generate email reply')
      console.log(error);
      
    }
    finally{
setloading(false)
    }

  };
  return (
  <Container maxWidth="md" sx={{py:4}}>
    <Typography variant='h3' comaponent='h1' gutterBottom>
       Email Reply Generator
    </Typography>
    <Box sx={{mx:3}}>
      <TextField 
       fullWidth
        multiline
         rows={6} 
         variant='outlined'
        label="Orginal Email Content"
       value={emailcontent ||''}
       onChange={(e)=> setEmailcontent(e.target.value)}
       sx={{mb:2}}/>
 
    <FormControl fullWidth sx={{mb:2}}>
      <InputLabel>Tone(optional)</InputLabel>
      <Select
      value={tone || ''}
      label={"Tone ()optional"}
      onChange={(e)=>setTone(e.target.value)}>
        <MenuItem value="">None</MenuItem>
        <MenuItem value="Professional">Professional</MenuItem>
        <MenuItem value="casual">casual</MenuItem>
        <MenuItem value="Friendly">Friendly</MenuItem>
      </Select>
    </FormControl>

    <Button
    variant="contained"
     onClick={handleSubmit}
     disabled={!emailcontent || loading}
     >
      {loading ? <CircularProgress size={24}/> : "Generate Reply"}
    </Button>
    </Box>
    {error && (
   <Typography color='error' sx={{mb:2}}>
     {error}
    </Typography>
    )}

    {generatedReply && (
<Box sx={{mt:3}}>
  <Typography variant='h6' gutterBottom>
    Generated Reply:
  </Typography>
  <TextField 
  fullWidth
  multiline
  rows={6}
  variant='outlined'
  value={generatedReply || ''} 
  inputProps={{readonly:true}} />
  <Button variant='outlined'
  sx={{mt:2}}
  onClick={()=>navigator.clipboard.writeText(generatedReply)}>
    copy to clipboard
  </Button>
</Box>
    )}  
    </Container>
  )
}

export default App
